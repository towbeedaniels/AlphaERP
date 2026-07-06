import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { firstValueFrom } from 'rxjs';
import { WorkOrder } from '../../database/entities/work-order.entity';
import { TimelineService } from '../timeline/timeline.service';
import { TimelineAction } from '../../database/entities/document-timeline.entity';

interface InvoiceResponse {
  InvoiceID: string;
  InvoiceNumber: string;
  GrossAmount: string;
  VATAmount: string;
  WHTAmount: string;
  NetAmount: string;
  TotalCost: string;
  ProfitAmount: string;
  ProfitMargin: string;
}

@Processor('work-orders')
export class WorkOrdersProcessor {
  private readonly logger = new Logger(WorkOrdersProcessor.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly timelineService: TimelineService,
    @InjectRepository(WorkOrder)
    private readonly woRepository: Repository<WorkOrder>,
  ) {}

  @Process('generate-invoice')
  async handleGenerateInvoice(job: Job) {
    const { workOrderId, tenantId, actorId, actorName } = job.data;
    this.logger.log(`Generating invoice for work order ${workOrderId}`);

    const wo = await this.woRepository.findOne({ where: { id: workOrderId, tenantId } });
    if (!wo) {
      this.logger.warn(`Work order ${workOrderId} not found`);
      return { success: false, error: 'Work order not found' };
    }

    if (wo.isInvoiced) {
      this.logger.warn(`Work order ${workOrderId} already invoiced (${wo.invoiceId})`);
      return { success: false, error: 'Already invoiced', invoiceId: wo.invoiceId };
    }

    const financialEngineUrl = this.configService.get<string>('FINANCIAL_ENGINE_URL') || 'http://financial-engine:8080';

    const serviceToken = this.jwtService.sign({
      sub: actorId,
      tenantId,
      email: 'cmms-service@alphaerp.internal',
      role: 'service',
    });

    const invoiceRequest = {
      client_id: wo.clientId,
      site_id: wo.siteId,
      work_order_id: wo.id,
      contract_id: wo.contractId || undefined,
      description: wo.title + (wo.description ? ` - ${wo.description}` : ''),
      line_items: [
        {
          description: wo.title,
          quantity: '1',
          unit_price: String(wo.totalCost ?? 0),
          total_amount: String(wo.totalCost ?? 0),
          service_type: 'contract',
          account_id: '00000000-0000-0000-0000-000000000000',
        },
      ],
      costs: {
        labor_cost: String(wo.laborCost ?? 0),
        parts_cost: String(wo.partsCost ?? 0),
        subcon_cost: String(wo.subconCost ?? 0),
        other_cost: '0',
        total_cost: String(wo.totalCost ?? 0),
      },
    };

    try {
      const response = await firstValueFrom(
        this.httpService.post<InvoiceResponse>(
          `${financialEngineUrl}/api/v1/invoices/process`,
          invoiceRequest,
          {
            headers: {
              'X-Tenant-ID': tenantId,
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${serviceToken}`,
            },
            timeout: 30000,
          },
        ),
      );

      const invoice = response.data;
      this.logger.log(`Invoice ${invoice.InvoiceNumber} generated for WO ${wo.woNumber}`);

      wo.invoiceId = invoice.InvoiceID;
      wo.invoiceNumber = invoice.InvoiceNumber;
      wo.isInvoiced = true;
      await this.woRepository.save(wo);

      await this.timelineService.add({
        tenantId,
        entityType: 'work_order' as any,
        entityId: wo.id,
        action: TimelineAction.INVOICED,
        actorId,
        actorName,
        comment: `Invoice ${invoice.InvoiceNumber} generated for ₦${Number(invoice.NetAmount).toLocaleString()} (incl. VAT ₦${Number(invoice.VATAmount).toLocaleString()}, WHT ₦${Number(invoice.WHTAmount).toLocaleString()})`,
        metadata: {
          invoiceId: invoice.InvoiceID,
          invoiceNumber: invoice.InvoiceNumber,
          grossAmount: invoice.GrossAmount,
          vatAmount: invoice.VATAmount,
          whtAmount: invoice.WHTAmount,
          netAmount: invoice.NetAmount,
        },
      });

      return { success: true, invoiceId: invoice.InvoiceID, invoiceNumber: invoice.InvoiceNumber };
    } catch (error: any) {
      const errBody = error.response?.data || {};
      this.logger.error(`Invoice generation failed for WO ${workOrderId}: ${error.message} | response: ${JSON.stringify(errBody)}`, error.stack);
      return {
        success: false,
        error: errBody.error || error.message || 'Unknown error',
      };
    }
  }

  @Process('check-sla')
  async handleCheckSla(job: Job) {
    this.logger.log(`Checking SLA for work order ${job.data.workOrderId}`);
  }

  @Process('notify-assignment')
  async handleNotifyAssignment(job: Job) {
    this.logger.log(`Notifying assignment for work order ${job.data.workOrderId}`);
  }
}
