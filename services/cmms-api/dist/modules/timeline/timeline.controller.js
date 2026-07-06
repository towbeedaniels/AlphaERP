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
exports.TimelineController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const timeline_service_1 = require("./timeline.service");
const document_timeline_entity_1 = require("../../database/entities/document-timeline.entity");
let TimelineController = class TimelineController {
    constructor(service) {
        this.service = service;
    }
    async getForEntity(tenantId, entityType, entityId) {
        return this.service.getForEntity(tenantId, entityType, entityId);
    }
};
exports.TimelineController = TimelineController;
__decorate([
    (0, common_1.Get)(':entityType/:entityId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get timeline for a document' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('entityType')),
    __param(2, (0, common_1.Param)('entityId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], TimelineController.prototype, "getForEntity", null);
exports.TimelineController = TimelineController = __decorate([
    (0, swagger_1.ApiTags)('Timeline'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)({ path: 'timeline', version: '1' }),
    __metadata("design:paramtypes", [timeline_service_1.TimelineService])
], TimelineController);
//# sourceMappingURL=timeline.controller.js.map