"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApprovalModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const approval_rule_entity_1 = require("../../database/entities/approval-rule.entity");
const approval_record_entity_1 = require("../../database/entities/approval-record.entity");
const user_entity_1 = require("../../database/entities/user.entity");
const work_request_entity_1 = require("../../database/entities/work-request.entity");
const approval_service_1 = require("./approval.service");
const approval_controller_1 = require("./approval.controller");
const timeline_module_1 = require("../timeline/timeline.module");
let ApprovalModule = class ApprovalModule {
};
exports.ApprovalModule = ApprovalModule;
exports.ApprovalModule = ApprovalModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([approval_rule_entity_1.ApprovalRule, approval_record_entity_1.ApprovalRecord, user_entity_1.User, work_request_entity_1.WorkRequest]),
            timeline_module_1.TimelineModule,
        ],
        controllers: [approval_controller_1.ApprovalController],
        providers: [approval_service_1.ApprovalService],
        exports: [approval_service_1.ApprovalService],
    })
], ApprovalModule);
//# sourceMappingURL=approval.module.js.map