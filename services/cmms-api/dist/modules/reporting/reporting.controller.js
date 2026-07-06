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
exports.ReportingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const reporting_service_1 = require("./reporting.service");
let ReportingController = class ReportingController {
    constructor(service) {
        this.service = service;
    }
    getDashboard(tenantId, siteId, clientId, fromStr, toStr) {
        const to = toStr ? new Date(toStr) : new Date();
        const from = fromStr ? new Date(fromStr) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
        return this.service.getFMDashboard(tenantId, { siteId, clientId, fromDate: from, toDate: to });
    }
    getWOTrend(tenantId, siteId, clientId, fromStr, toStr, groupBy = 'month') {
        const to = toStr ? new Date(toStr) : new Date();
        const from = fromStr ? new Date(fromStr) : new Date(to.getTime() - 90 * 24 * 60 * 60 * 1000);
        return this.service.getWOTrend(tenantId, { siteId, clientId, fromDate: from, toDate: to, groupBy });
    }
    getPortfolio(tenantId, siteId, clientId) {
        return this.service.getPortfolioDashboard(tenantId, { siteId, clientId });
    }
    exportData(tenantId, reportType, siteId, clientId, fromStr, toStr, format = 'csv') {
        const to = toStr ? new Date(toStr) : new Date();
        const from = fromStr ? new Date(fromStr) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
        return this.service.getExportData(tenantId, reportType, {
            fromDate: from, toDate: to, siteId, clientId, format,
        });
    }
};
exports.ReportingController = ReportingController;
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Get FM KPIs dashboard (MTTR, MTBF, PM compliance, etc)' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)('site_id')),
    __param(2, (0, common_1.Query)('client_id')),
    __param(3, (0, common_1.Query)('from')),
    __param(4, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], ReportingController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('trends/work-orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Get work order trend data' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)('site_id')),
    __param(2, (0, common_1.Query)('client_id')),
    __param(3, (0, common_1.Query)('from')),
    __param(4, (0, common_1.Query)('to')),
    __param(5, (0, common_1.Query)('group_by')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], ReportingController.prototype, "getWOTrend", null);
__decorate([
    (0, common_1.Get)('portfolio'),
    (0, swagger_1.ApiOperation)({ summary: 'Get portfolio dashboard summary' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)('site_id')),
    __param(2, (0, common_1.Query)('client_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], ReportingController.prototype, "getPortfolio", null);
__decorate([
    (0, common_1.Get)('export/:type'),
    (0, swagger_1.ApiOperation)({ summary: 'Export report data' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('type')),
    __param(2, (0, common_1.Query)('site_id')),
    __param(3, (0, common_1.Query)('client_id')),
    __param(4, (0, common_1.Query)('from')),
    __param(5, (0, common_1.Query)('to')),
    __param(6, (0, common_1.Query)('format')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], ReportingController.prototype, "exportData", null);
exports.ReportingController = ReportingController = __decorate([
    (0, swagger_1.ApiTags)('Reporting'),
    (0, common_1.Controller)({ path: 'reporting', version: '1' }),
    __metadata("design:paramtypes", [reporting_service_1.ReportingService])
], ReportingController);
//# sourceMappingURL=reporting.controller.js.map