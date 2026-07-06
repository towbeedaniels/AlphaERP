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
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bull_1 = require("@nestjs/bull");
const notification_entity_1 = require("../../database/entities/notification.entity");
const user_entity_1 = require("../../database/entities/user.entity");
const email_provider_1 = require("./providers/email.provider");
const sms_provider_1 = require("./providers/sms.provider");
const push_provider_1 = require("./providers/push.provider");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    constructor(notifRepo, userRepo, notifQueue, email, sms, push) {
        this.notifRepo = notifRepo;
        this.userRepo = userRepo;
        this.notifQueue = notifQueue;
        this.email = email;
        this.sms = sms;
        this.push = push;
        this.logger = new common_1.Logger(NotificationsService_1.name);
    }
    async notifyRole(tenantId, roles, payload) {
        const users = await this.userRepo.find({
            where: { tenantId, role: (0, typeorm_2.In)(roles) },
            select: ['id'],
        });
        if (users.length === 0)
            return [];
        const notifications = await Promise.all(users.map(u => this.send({
            tenantId,
            userId: u.id,
            channel: notification_entity_1.NotificationChannel.IN_APP,
            ...payload,
        })));
        return notifications;
    }
    async send(dto) {
        const notification = this.notifRepo.create({
            ...dto,
            status: notification_entity_1.NotificationStatus.PENDING,
        });
        const saved = await this.notifRepo.save(notification);
        // Queue for async delivery
        await this.notifQueue.add('deliver', { notificationId: saved.id }, {
            attempts: 3,
            backoff: { type: 'exponential', delay: 60_000 },
        });
        return saved;
    }
    async deliver(notificationId) {
        const notif = await this.notifRepo.findOne({ where: { id: notificationId } });
        if (!notif) {
            this.logger.warn(`Notification ${notificationId} not found`);
            return;
        }
        let success = false;
        switch (notif.channel) {
            case notification_entity_1.NotificationChannel.EMAIL:
                success = await this.email.send({
                    to: [notif.userId || ''],
                    subject: notif.title,
                    html: notif.body,
                });
                break;
            case notification_entity_1.NotificationChannel.SMS:
                success = await this.sms.send({
                    to: notif.userId || '',
                    message: `${notif.title}: ${notif.body}`,
                });
                break;
            case notification_entity_1.NotificationChannel.PUSH:
                success = await this.push.send({
                    tokens: [notif.userId || ''],
                    title: notif.title,
                    body: notif.body,
                    data: notif.data,
                });
                break;
            case notification_entity_1.NotificationChannel.IN_APP:
                // In-app notifications are "sent" immediately (just saved to DB)
                success = true;
                break;
        }
        notif.status = success ? notification_entity_1.NotificationStatus.SENT : notification_entity_1.NotificationStatus.FAILED;
        notif.sentAt = new Date();
        if (!success) {
            notif.retryCount += 1;
            notif.errorMessage = 'Delivery failed';
        }
        await this.notifRepo.save(notif);
    }
    async getUserNotifications(tenantId, userId, query) {
        const qb = this.notifRepo.createQueryBuilder('n')
            .where('n.tenantId = :tenantId', { tenantId })
            .andWhere('n.userId = :userId', { userId });
        if (query.status)
            qb.andWhere('n.status = :status', { status: query.status });
        if (query.event)
            qb.andWhere('n.event = :event', { event: query.event });
        if (query.unreadOnly)
            qb.andWhere('n.status != :readStatus', { readStatus: notification_entity_1.NotificationStatus.READ });
        const page = query.page || 1;
        const limit = Math.min(query.limit || 50, 100);
        qb.orderBy('n.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total, unread: data.filter(n => n.status !== notification_entity_1.NotificationStatus.READ).length, page, limit };
    }
    async markAsRead(tenantId, notificationId) {
        await this.notifRepo.update({ id: notificationId, tenantId }, { status: notification_entity_1.NotificationStatus.READ, readAt: new Date() });
    }
    async markAllAsRead(tenantId, userId) {
        await this.notifRepo.update({ tenantId, userId, status: notification_entity_1.NotificationStatus.SENT }, { status: notification_entity_1.NotificationStatus.READ, readAt: new Date() });
    }
    async getUnreadCount(tenantId, userId) {
        return this.notifRepo.count({
            where: { tenantId, userId, status: notification_entity_1.NotificationStatus.SENT },
        });
    }
    // ========== CONVENIENCE METHODS FOR BUSINESS EVENTS ==========
    async notifyWOAssigned(tenantId, technicianId, woNumber) {
        return this.send({
            tenantId, userId: technicianId, event: notification_entity_1.NotificationEvent.WO_ASSIGNED,
            channel: notification_entity_1.NotificationChannel.IN_APP,
            title: 'Work Order Assigned',
            body: `WO ${woNumber} has been assigned to you`,
            referenceType: 'work_order', referenceId: woNumber,
        });
    }
    async notifySLAbreached(tenantId, userId, contractName, woNumber) {
        return this.send({
            tenantId, userId, event: notification_entity_1.NotificationEvent.SLA_BREACHED,
            channel: notification_entity_1.NotificationChannel.EMAIL,
            title: 'SLA Breach Alert',
            body: `SLA breached on contract "${contractName}" for WO ${woNumber}`,
            referenceType: 'contract', referenceId: contractName,
        });
    }
    async notifyLowStock(tenantId, managerId, itemName, currentStock) {
        return this.send({
            tenantId, userId: managerId, event: notification_entity_1.NotificationEvent.LOW_STOCK,
            channel: notification_entity_1.NotificationChannel.IN_APP,
            title: 'Low Stock Alert',
            body: `"${itemName}" is low (${currentStock} remaining). Please reorder.`,
            referenceType: 'inventory', referenceId: itemName,
        });
    }
    async notifyWOReadyForValidation(tenantId, woNumber) {
        return this.notifyRole(tenantId, [user_entity_1.UserRole.PROCUREMENT], {
            event: notification_entity_1.NotificationEvent.INVOICE_READY_FOR_VALIDATION,
            title: 'WO Ready for Vendor Validation',
            body: `Work order ${woNumber} has been approved and needs vendor validation before invoicing.`,
            referenceType: 'work_order',
            referenceId: woNumber,
        });
    }
    async notifyWOReadyForInvoice(tenantId, woNumber) {
        return this.notifyRole(tenantId, [user_entity_1.UserRole.FINANCE], {
            event: notification_entity_1.NotificationEvent.WO_READY_FOR_INVOICE,
            title: 'WO Ready for Invoice',
            body: `Work order ${woNumber} has been vendor-validated and is ready for invoice generation.`,
            referenceType: 'work_order',
            referenceId: woNumber,
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, bull_1.InjectQueue)('notifications')),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository, Object, email_provider_1.EmailProvider,
        sms_provider_1.SmsProvider,
        push_provider_1.PushProvider])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map