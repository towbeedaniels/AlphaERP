import { Injectable, Logger, BadRequestException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class FinanceService {
  private readonly logger = new Logger(FinanceService.name);
  private readonly engineUrl: string;
  private readonly jwtSecret: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.engineUrl =
      this.configService.get<string>('FINANCIAL_ENGINE_URL') || 'http://financial-engine:8080';
    this.jwtSecret = this.configService.get<string>('JWT_SECRET', 'alphaerp-dev-secret');
  }

  private buildServiceToken(tenantId: string): string {
    return this.jwtService.sign({
      sub: '00000000-0000-0000-0000-000000000000',
      tenantId,
      email: 'cmms-service@alphaerp.internal',
      role: 'service',
    });
  }

  private async request<T = any>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    tenantId: string,
    body?: any,
    params?: any,
  ): Promise<T> {
    const token = this.buildServiceToken(tenantId);
    const url = `${this.engineUrl}${path}`;

    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
        'X-Tenant-ID': tenantId,
        'Content-Type': 'application/json',
      };
      const config = { headers, params };

      let res;
      if (method === 'GET') {
        res = await firstValueFrom(this.httpService.get(url, config));
      } else if (method === 'POST') {
        res = await firstValueFrom(this.httpService.post(url, body || {}, config));
      } else if (method === 'PUT') {
        res = await firstValueFrom(this.httpService.put(url, body || {}, config));
      } else {
        res = await firstValueFrom(this.httpService.delete(url, config));
      }
      return res.data as T;
    } catch (err: any) {
      const status = err?.response?.status;
      const message = err?.response?.data?.message || err?.response?.data?.error || err.message;
      this.logger.error(`[FinanceProxy] ${method} ${path} failed: ${status} ${message}`);
      if (status === 404) {
        throw new NotFoundException(message || 'Not found in financial engine');
      }
      if (status === 400) {
        throw new BadRequestException(message || 'Invalid request to financial engine');
      }
      throw new InternalServerErrorException(
        `Financial engine error: ${message || 'unknown'}`,
      );
    }
  }

  private getTenantId(req: any): string {
    return (
      req?.user?.tenantId ||
      req?.headers?.['x-tenant-id'] ||
      req?.headers?.['X-Tenant-ID'] ||
      ''
    );
  }

  async listAccounts(req: any, accountType?: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('GET', '/api/v1/accounts', tenantId, undefined, accountType ? { account_type: accountType } : undefined);
  }

  async getAccount(req: any, id: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('GET', `/api/v1/accounts/${id}`, tenantId);
  }

  async createAccount(req: any, dto: any): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('POST', '/api/v1/accounts', tenantId, dto);
  }

  async listJournalEntries(req: any, params?: any): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('GET', '/api/v1/journals', tenantId, undefined, params);
  }

  async getJournalEntry(req: any, id: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('GET', `/api/v1/journals/${id}`, tenantId);
  }

  async reverseJournalEntry(req: any, id: string, reason: string, reversedBy: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('POST', `/api/v1/journals/${id}/reverse`, tenantId, { reason, reversed_by: reversedBy });
  }

  async listInvoices(req: any, params?: any): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('GET', '/api/v1/invoices', tenantId, undefined, params);
  }

  async getInvoice(req: any, id: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('GET', `/api/v1/invoices/${id}`, tenantId);
  }

  async getTaxRates(req: any, countryCode?: string, taxType?: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    const params: any = {};
    if (countryCode) params.country_code = countryCode;
    if (taxType) params.tax_type = taxType;
    return this.request('GET', '/api/v1/taxes/rates', tenantId, undefined, params);
  }

  async getWHTMatrix(req: any, countryCode?: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    const params: any = {};
    if (countryCode) params.country_code = countryCode;
    return this.request('GET', '/api/v1/taxes/wht-matrix', tenantId, undefined, params);
  }

  async getPAYEBrackets(req: any, countryCode?: string, asOf?: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    const params: any = {};
    if (countryCode) params.country_code = countryCode;
    if (asOf) params.as_of = asOf;
    return this.request('GET', '/api/v1/taxes/paye-brackets', tenantId, undefined, params);
  }

  async computePAYE(req: any, grossPay: string, countryCode?: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('POST', '/api/v1/taxes/compute/paye', tenantId, {
      gross_pay: grossPay,
      country_code: countryCode || 'NG',
    });
  }

  async computeDeductions(req: any, grossPay: string, countryCode?: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('POST', '/api/v1/taxes/compute/deductions', tenantId, {
      gross_pay: grossPay,
      country_code: countryCode || 'NG',
    });
  }

  async getTrialBalance(req: any, asOf?: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    const params: any = {};
    if (asOf) params.as_of = asOf;
    return this.request('GET', '/api/v1/reporting/trial-balance', tenantId, undefined, params);
  }

  async getProfitLoss(req: any, from?: string, to?: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    const params: any = {};
    if (from) params.from = from;
    if (to) params.to = to;
    return this.request('GET', '/api/v1/reporting/profit-loss', tenantId, undefined, params);
  }

  async getBalanceSheet(req: any, asOf?: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    const params: any = {};
    if (asOf) params.as_of = asOf;
    return this.request('GET', '/api/v1/reporting/balance-sheet', tenantId, undefined, params);
  }

  async listTransmissions(req: any, params?: any): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('GET', '/api/v1/taxes/transmissions', tenantId, undefined, params);
  }

  async getTransmission(req: any, id: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('GET', `/api/v1/taxes/transmissions/${id}`, tenantId);
  }

  async retryTransmission(req: any, id: string): Promise<any> {
    const tenantId = this.getTenantId(req);
    return this.request('POST', `/api/v1/taxes/transmissions/${id}/retry`, tenantId);
  }
}
