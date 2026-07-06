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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentTimeline = exports.TimelineAction = exports.TimelineEntityType = void 0;
const typeorm_1 = require("typeorm");
var TimelineEntityType;
(function (TimelineEntityType) {
    TimelineEntityType["WORK_REQUEST"] = "work_request";
    TimelineEntityType["WORK_ORDER"] = "work_order";
    TimelineEntityType["PURCHASE_ORDER"] = "purchase_order";
    TimelineEntityType["REQUISITION"] = "requisition";
    TimelineEntityType["CONTRACT"] = "contract";
    TimelineEntityType["INVOICE"] = "invoice";
    TimelineEntityType["ASSET"] = "asset";
})(TimelineEntityType || (exports.TimelineEntityType = TimelineEntityType = {}));
var TimelineAction;
(function (TimelineAction) {
    TimelineAction["CREATED"] = "created";
    TimelineAction["UPDATED"] = "updated";
    TimelineAction["SUBMITTED"] = "submitted";
    TimelineAction["REVIEW_STARTED"] = "review_started";
    TimelineAction["REVIEWED"] = "reviewed";
    TimelineAction["REVIEW_REJECTED"] = "review_rejected";
    TimelineAction["APPROVAL_REQUESTED"] = "approval_requested";
    TimelineAction["APPROVAL_LEVEL_ASSIGNED"] = "approval_level_assigned";
    TimelineAction["APPROVED"] = "approved";
    TimelineAction["REJECTED"] = "rejected";
    TimelineAction["CONVERTED"] = "converted";
    TimelineAction["ASSIGNED"] = "assigned";
    TimelineAction["STARTED"] = "started";
    TimelineAction["COMPLETED"] = "completed";
    TimelineAction["CANCELLED"] = "cancelled";
    TimelineAction["CLOSED"] = "closed";
    TimelineAction["COMMENT_ADDED"] = "comment_added";
    TimelineAction["STATUS_CHANGED"] = "status_changed";
    TimelineAction["ATTACHMENT_ADDED"] = "attachment_added";
    TimelineAction["INVOICED"] = "invoiced";
    TimelineAction["VENDOR_VALIDATED"] = "vendor_validated";
})(TimelineAction || (exports.TimelineAction = TimelineAction = {}));
let DocumentTimeline = class DocumentTimeline {
};
exports.DocumentTimeline = DocumentTimeline;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum', enum: TimelineEntityType,
    }),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "entityType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'entity_id' }),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "entityId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum', enum: TimelineAction,
    }),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "action", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'actor_id', nullable: true }),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "actorId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'actor_name', length: 200, nullable: true }),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "actorName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'actor_role', length: 50, nullable: true }),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "actorRole", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'old_status', length: 50, nullable: true }),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "oldStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'new_status', length: 50, nullable: true }),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "newStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], DocumentTimeline.prototype, "comment", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], DocumentTimeline.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], DocumentTimeline.prototype, "createdAt", void 0);
exports.DocumentTimeline = DocumentTimeline = __decorate([
    (0, typeorm_1.Entity)('document_timeline'),
    (0, typeorm_1.Index)(['tenantId', 'entityType', 'entityId']),
    (0, typeorm_1.Index)(['tenantId', 'createdAt'])
], DocumentTimeline);
//# sourceMappingURL=document-timeline.entity.js.map