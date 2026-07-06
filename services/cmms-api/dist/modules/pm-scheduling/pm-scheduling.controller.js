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
exports.PmSchedulingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const pm_scheduling_service_1 = require("./pm-scheduling.service");
const create_pm_schedule_dto_1 = require("./dto/create-pm-schedule.dto");
const update_pm_schedule_dto_1 = require("./dto/update-pm-schedule.dto");
let PmSchedulingController = class PmSchedulingController {
    constructor(service) {
        this.service = service;
    }
    create(tenantId, dto) {
        return this.service.create({ ...dto, tenantId });
    }
    findAll(tenantId, query) {
        return this.service.findAll(tenantId, query);
    }
    findOne(tenantId, id) {
        return this.service.findOne(tenantId, id);
    }
    update(tenantId, id, dto) {
        return this.service.update(tenantId, id, dto);
    }
    generate(tenantId) {
        return this.service.generateWorkOrders(tenantId);
    }
};
exports.PmSchedulingController = PmSchedulingController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a preventive maintenance schedule' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_pm_schedule_dto_1.CreatePmScheduleDto]),
    __metadata("design:returntype", void 0)
], PmSchedulingController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List PM schedules' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PmSchedulingController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get PM schedule by ID' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], PmSchedulingController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update PM schedule' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_pm_schedule_dto_1.UpdatePmScheduleDto]),
    __metadata("design:returntype", void 0)
], PmSchedulingController.prototype, "update", null);
__decorate([
    (0, common_1.Post)('generate'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Manually trigger PM work order generation' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PmSchedulingController.prototype, "generate", null);
exports.PmSchedulingController = PmSchedulingController = __decorate([
    (0, swagger_1.ApiTags)('PM Scheduling'),
    (0, common_1.Controller)({ path: 'pm-schedules', version: '1' }),
    __metadata("design:paramtypes", [pm_scheduling_service_1.PmSchedulingService])
], PmSchedulingController);
//# sourceMappingURL=pm-scheduling.controller.js.map