"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkRequestsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const work_request_entity_1 = require("../../database/entities/work-request.entity");
const work_order_entity_1 = require("../../database/entities/work-order.entity");
const work_requests_service_1 = require("./work-requests.service");
const work_requests_controller_1 = require("./work-requests.controller");
const approval_module_1 = require("../approval/approval.module");
const timeline_module_1 = require("../timeline/timeline.module");
const notifications_module_1 = require("../notifications/notifications.module");
let WorkRequestsModule = class WorkRequestsModule {
};
exports.WorkRequestsModule = WorkRequestsModule;
exports.WorkRequestsModule = WorkRequestsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([work_request_entity_1.WorkRequest, work_order_entity_1.WorkOrder]),
            approval_module_1.ApprovalModule,
            timeline_module_1.TimelineModule,
            notifications_module_1.NotificationsModule,
        ],
        controllers: [work_requests_controller_1.WorkRequestsController],
        providers: [work_requests_service_1.WorkRequestsService],
        exports: [work_requests_service_1.WorkRequestsService],
    })
], WorkRequestsModule);
//# sourceMappingURL=work-requests.module.js.map