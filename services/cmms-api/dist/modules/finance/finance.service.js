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
var FinanceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const rxjs_1 = require("rxjs");
let FinanceService = FinanceService_1 = class FinanceService {
    constructor(httpService, jwtService, configService) {
        this.httpService = httpService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.logger = new common_1.Logger(FinanceService_1.name);
        this.engineUrl =
            this.configService.get('FINANCIAL_ENGINE_URL') || 'http://financial-engine:8080';
        this.jwtSecret = this.configService.get('JWT_SECRET', 'alphaerp-dev-secret');
    }
    buildServiceToken(tenantId) {
        return this.jwtService.sign({
            sub: '00000000-0000-0000-0000-000000000000',
            tenantId,
            email: 'cmms-service@alphaerp.internal',
            role: 'service',
        });
    }
    async request(method, path, tenantId, body, params) {
        const token = this.buildServiceToken(tenantId);
        const url = `${this.engineUrl}${path}`;
        try {
            const headers = {
                Authorization: `Bearer ${token}`,
                'X-Tenant-ID': tenantId,
                'Content-Type': 'application/json',
            };
            const config = { headers, params };
            let res;
            if (method === 'GET') {
                res = await (0, rxjs_1.firstValueFrom)(this.httpService.get(url, config));
            }
            else if (method === 'POST') {
                res = await (0, rxjs_1.firstValueFrom)(this.httpService.post(url, body || {}, config));
            }
            else if (method === 'PUT') {
                res = await (0, rxjs_1.firstValueFrom)(this.httpService.put(url, body || {}, config));
            }
            else {
                res = await (0, rxjs_1.firstValueFrom)(this.httpService.delete(url, config));
            }
            return res.data;
        }
        catch (err) {
            const status = err?.response?.status;
            const message = err?.response?.data?.message || err?.response?.data?.error || err.message;
            this.logger.error(`[FinanceProxy] ${method} ${path} failed: ${status} ${message}`);
            if (status === 404) {
                throw new common_1.NotFoundException(message || 'Not found in financial engine');
            }
            if (status === 400) {
                throw new common_1.BadRequestException(message || 'Invalid request to financial engine');
            }
            throw new common_1.InternalServerErrorException(`Financial engine error: ${message || 'unknown'}`);
        }
    }
    getTenantId(req) {
        return (req?.user?.tenantId ||
            req?.headers?.['x-tenant-id'] ||
            req?.headers?.['X-Tenant-ID'] ||
            '');
    }
    async listAccounts(req, accountType) {
        const tenantId = this.getTenantId(req);
        return this.request('GET', '/api/v1/accounts', tenantId, undefined, accountType ? { account_type: accountType } : undefined);
    }
    async getAccount(req, id) {
        const tenantId = this.getTenantId(req);
        return this.request('GET', `/api/v1/accounts/${id}`, tenantId);
    }
    async createAccount(req, dto) {
        const tenantId = this.getTenantId(req);
        return this.request('POST', '/api/v1/accounts', tenantId, dto);
    }
    async listJournalEntries(req, params) {
        const tenantId = this.getTenantId(req);
        return this.request('GET', '/api/v1/journals', tenantId, undefined, params);
    }
    async getJournalEntry(req, id) {
        const tenantId = this.getTenantId(req);
        return this.request('GET', `/api/v1/journals/${id}`, tenantId);
    }
    async reverseJournalEntry(req, id, reason, reversedBy) {
        const tenantId = this.getTenantId(req);
        return this.request('POST', `/api/v1/journals/${id}/reverse`, tenantId, { reason, reversed_by: reversedBy });
    }
    async listInvoices(req, params) {
        const tenantId = this.getTenantId(req);
        return this.request('GET', '/api/v1/invoices', tenantId, undefined, params);
    }
    async getInvoice(req, id) {
        const tenantId = this.getTenantId(req);
        return this.request('GET', `/api/v1/invoices/${id}`, tenantId);
    }
    async getTaxRates(req, countryCode, taxType) {
        const tenantId = this.getTenantId(req);
        const params = {};
        if (countryCode)
            params.country_code = countryCode;
        if (taxType)
            params.tax_type = taxType;
        return this.request('GET', '/api/v1/taxes/rates', tenantId, undefined, params);
    }
    async getWHTMatrix(req, countryCode) {
        const tenantId = this.getTenantId(req);
        const params = {};
        if (countryCode)
            params.country_code = countryCode;
        return this.request('GET', '/api/v1/taxes/wht-matrix', tenantId, undefined, params);
    }
    async getPAYEBrackets(req, countryCode, asOf) {
        const tenantId = this.getTenantId(req);
        const params = {};
        if (countryCode)
            params.country_code = countryCode;
        if (asOf)
            params.as_of = asOf;
        return this.request('GET', '/api/v1/taxes/paye-brackets', tenantId, undefined, params);
    }
    async computePAYE(req, grossPay, countryCode) {
        const tenantId = this.getTenantId(req);
        return this.request('POST', '/api/v1/taxes/compute/paye', tenantId, {
            gross_pay: grossPay,
            country_code: countryCode || 'NG',
        });
    }
    async computeDeductions(req, grossPay, countryCode) {
        const tenantId = this.getTenantId(req);
        return this.request('POST', '/api/v1/taxes/compute/deductions', tenantId, {
            gross_pay: grossPay,
            country_code: countryCode || 'NG',
        });
    }
    async getTrialBalance(req, asOf) {
        const tenantId = this.getTenantId(req);
        const params = {};
        if (asOf)
            params.as_of = asOf;
        return this.request('GET', '/api/v1/reporting/trial-balance', tenantId, undefined, params);
    }
    async getProfitLoss(req, from, to) {
        const tenantId = this.getTenantId(req);
        const params = {};
        if (from)
            params.from = from;
        if (to)
            params.to = to;
        return this.request('GET', '/api/v1/reporting/profit-loss', tenantId, undefined, params);
    }
    async getBalanceSheet(req, asOf) {
        const tenantId = this.getTenantId(req);
        const params = {};
        if (asOf)
            params.as_of = asOf;
        return this.request('GET', '/api/v1/reporting/balance-sheet', tenantId, undefined, params);
    }
    async listTransmissions(req, params) {
        const tenantId = this.getTenantId(req);
        return this.request('GET', '/api/v1/taxes/transmissions', tenantId, undefined, params);
    }
    async getTransmission(req, id) {
        const tenantId = this.getTenantId(req);
        return this.request('GET', `/api/v1/taxes/transmissions/${id}`, tenantId);
    }
    async retryTransmission(req, id) {
        const tenantId = this.getTenantId(req);
        return this.request('POST', `/api/v1/taxes/transmissions/${id}/retry`, tenantId);
    }
};
exports.FinanceService = FinanceService;
exports.FinanceService = FinanceService = FinanceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        jwt_1.JwtService,
        config_1.ConfigService])
], FinanceService);
//# sourceMappingURL=finance.service.js.map