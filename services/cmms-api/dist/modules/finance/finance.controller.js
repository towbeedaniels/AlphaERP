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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_entity_1 = require("../../database/entities/user.entity");
const finance_service_1 = require("./finance.service");
let FinanceController = class FinanceController {
    constructor(financeService) {
        this.financeService = financeService;
    }
    listAccounts(req, accountType) {
        return this.financeService.listAccounts(req, accountType);
    }
    getAccount(req, id) {
        return this.financeService.getAccount(req, id);
    }
    createAccount(req, dto) {
        return this.financeService.createAccount(req, dto);
    }
    listJournalEntries(req, query) {
        return this.financeService.listJournalEntries(req, query);
    }
    getJournalEntry(req, id) {
        return this.financeService.getJournalEntry(req, id);
    }
    reverseJournalEntry(req, id, body) {
        const reversedBy = req?.user?.sub || '';
        return this.financeService.reverseJournalEntry(req, id, body.reason, reversedBy);
    }
    listInvoices(req, query) {
        return this.financeService.listInvoices(req, query);
    }
    getInvoice(req, id) {
        return this.financeService.getInvoice(req, id);
    }
    getTaxRates(req, countryCode, taxType) {
        return this.financeService.getTaxRates(req, countryCode, taxType);
    }
    getWHTMatrix(req, countryCode) {
        return this.financeService.getWHTMatrix(req, countryCode);
    }
    getPAYEBrackets(req, countryCode, asOf) {
        return this.financeService.getPAYEBrackets(req, countryCode, asOf);
    }
    computePAYE(req, body) {
        return this.financeService.computePAYE(req, body.grossPay, body.countryCode);
    }
    computeDeductions(req, body) {
        return this.financeService.computeDeductions(req, body.grossPay, body.countryCode);
    }
    getTrialBalance(req, asOf) {
        return this.financeService.getTrialBalance(req, asOf);
    }
    getProfitLoss(req, from, to) {
        return this.financeService.getProfitLoss(req, from, to);
    }
    getBalanceSheet(req, asOf) {
        return this.financeService.getBalanceSheet(req, asOf);
    }
    listTransmissions(req, query) {
        return this.financeService.listTransmissions(req, query);
    }
    getTransmission(req, id) {
        return this.financeService.getTransmission(req, id);
    }
    retryTransmission(req, id) {
        return this.financeService.retryTransmission(req, id);
    }
};
exports.FinanceController = FinanceController;
__decorate([
    (0, common_1.Get)('accounts'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('accountType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listAccounts", null);
__decorate([
    (0, common_1.Get)('accounts/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getAccount", null);
__decorate([
    (0, common_1.Post)('accounts'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.FINANCE, user_entity_1.UserRole.SUPER_ADMIN),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createAccount", null);
__decorate([
    (0, common_1.Get)('journals'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listJournalEntries", null);
__decorate([
    (0, common_1.Get)('journals/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getJournalEntry", null);
__decorate([
    (0, common_1.Post)('journals/:id/reverse'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.FINANCE, user_entity_1.UserRole.SUPER_ADMIN),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "reverseJournalEntry", null);
__decorate([
    (0, common_1.Get)('invoices'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listInvoices", null);
__decorate([
    (0, common_1.Get)('invoices/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getInvoice", null);
__decorate([
    (0, common_1.Get)('taxes/rates'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('countryCode')),
    __param(2, (0, common_1.Query)('taxType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getTaxRates", null);
__decorate([
    (0, common_1.Get)('taxes/wht-matrix'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('countryCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getWHTMatrix", null);
__decorate([
    (0, common_1.Get)('taxes/paye-brackets'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('countryCode')),
    __param(2, (0, common_1.Query)('asOf')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getPAYEBrackets", null);
__decorate([
    (0, common_1.Post)('taxes/compute/paye'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "computePAYE", null);
__decorate([
    (0, common_1.Post)('taxes/compute/deductions'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "computeDeductions", null);
__decorate([
    (0, common_1.Get)('reports/trial-balance'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('asOf')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getTrialBalance", null);
__decorate([
    (0, common_1.Get)('reports/profit-loss'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getProfitLoss", null);
__decorate([
    (0, common_1.Get)('reports/balance-sheet'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('asOf')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getBalanceSheet", null);
__decorate([
    (0, common_1.Get)('transmissions'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listTransmissions", null);
__decorate([
    (0, common_1.Get)('transmissions/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getTransmission", null);
__decorate([
    (0, common_1.Post)('transmissions/:id/retry'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.FINANCE, user_entity_1.UserRole.SUPER_ADMIN),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "retryTransmission", null);
exports.FinanceController = FinanceController = __decorate([
    (0, common_1.Controller)('finance'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.FINANCE, user_entity_1.UserRole.SUPER_ADMIN),
    __metadata("design:paramtypes", [finance_service_1.FinanceService])
], FinanceController);
//# sourceMappingURL=finance.controller.js.map