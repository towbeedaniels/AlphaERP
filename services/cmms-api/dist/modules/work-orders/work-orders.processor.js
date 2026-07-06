"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var WorkOrdersProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkOrdersProcessor = void 0;
const bull_1 = require("@nestjs/bull");
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const rxjs_1 = require("rxjs");
const work_order_entity_1 = require("../../database/entities/work-order.entity");
const timeline_service_1 = require("../timeline/timeline.service");
const document_timeline_entity_1 = require("../../database/entities/document-timeline.entity");
let WorkOrdersProcessor = WorkOrdersProcessor_1 = class WorkOrdersProcessor {
    constructor(httpService, configService, jwtService, timelineService, woRepository) {
        this.httpService = httpService;
        this.configService = configService;
        this.jwtService = jwtService;
        this.timelineService = timelineService;
        this.woRepository = woRepository;
        this.logger = new common_1.Logger(WorkOrdersProcessor_1.name);
    }
    async handleGenerateInvoice(job) {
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
        const financialEngineUrl = this.configService.get('FINANCIAL_ENGINE_URL') || 'http://financial-engine:8080';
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
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${financialEngineUrl}/api/v1/invoices/process`, invoiceRequest, {
                headers: {
                    'X-Tenant-ID': tenantId,
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${serviceToken}`,
                },
                timeout: 30000,
            }));
            const invoice = response.data;
            this.logger.log(`Invoice ${invoice.InvoiceNumber} generated for WO ${wo.woNumber}`);
            wo.invoiceId = invoice.InvoiceID;
            wo.invoiceNumber = invoice.InvoiceNumber;
            wo.isInvoiced = true;
            await this.woRepository.save(wo);
            await this.timelineService.add({
                tenantId,
                entityType: 'work_order',
                entityId: wo.id,
                action: document_timeline_entity_1.TimelineAction.INVOICED,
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
        }
        catch (error) {
            const errBody = error.response?.data || {};
            this.logger.error(`Invoice generation failed for WO ${workOrderId}: ${error.message} | response: ${JSON.stringify(errBody)}`, error.stack);
            return {
                success: false,
                error: errBody.error || error.message || 'Unknown error',
            };
        }
    }
    async handleCheckSla(job) {
        this.logger.log(`Checking SLA for work order ${job.data.workOrderId}`);
    }
    async handleNotifyAssignment(job) {
        this.logger.log(`Notifying assignment for work order ${job.data.workOrderId}`);
    }
};
exports.WorkOrdersProcessor = WorkOrdersProcessor;
__decorate([
    (0, bull_1.Process)('generate-invoice'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkOrdersProcessor.prototype, "handleGenerateInvoice", null);
__decorate([
    (0, bull_1.Process)('check-sla'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkOrdersProcessor.prototype, "handleCheckSla", null);
__decorate([
    (0, bull_1.Process)('notify-assignment'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkOrdersProcessor.prototype, "handleNotifyAssignment", null);
exports.WorkOrdersProcessor = WorkOrdersProcessor = WorkOrdersProcessor_1 = __decorate([
    (0, bull_1.Processor)('work-orders'),
    __param(4, (0, typeorm_1.InjectRepository)(work_order_entity_1.WorkOrder)),
    __metadata("design:paramtypes", [axios_1.HttpService,
        config_1.ConfigService,
        jwt_1.JwtService,
        timeline_service_1.TimelineService,
        typeorm_2.Repository])
], WorkOrdersProcessor);
//# sourceMappingURL=work-orders.processor.js.map