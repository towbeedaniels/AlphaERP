import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import {
  Notification, NotificationChannel, NotificationStatus, NotificationEvent,
} from '../../database/entities/notification.entity';
import { User, UserRole } from '../../database/entities/user.entity';
import { EmailProvider, EmailPayload } from './providers/email.provider';
import { SmsProvider, SmsPayload } from './providers/sms.provider';
import { PushProvider, PushPayload } from './providers/push.provider';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Notification)
    private notifRepo: Repository<Notification>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectQueue('notifications')
    private notifQueue: Queue,
    private email: EmailProvider,
    private sms: SmsProvider,
    private push: PushProvider,
  ) {}

  private async notifyRole(tenantId: string, roles: UserRole[], payload: {
    event: NotificationEvent;
    title: string;
    body: string;
    referenceType?: string;
    referenceId?: string;
    data?: Record<string, any>;
  }) {
    const users = await this.userRepo.find({
      where: { tenantId, role: In(roles) },
      select: ['id'],
    });
    if (users.length === 0) return [];
    const notifications = await Promise.all(
      users.map(u =>
        this.send({
          tenantId,
          userId: u.id,
          channel: NotificationChannel.IN_APP,
          ...payload,
        }),
      ),
    );
    return notifications;
  }

  async send(dto: {
    tenantId: string;
    userId?: string;
    event: NotificationEvent;
    channel: NotificationChannel;
    title: string;
    body: string;
    data?: Record<string, any>;
    referenceType?: string;
    referenceId?: string;
  }) {
    const notification = this.notifRepo.create({
      ...dto,
      status: NotificationStatus.PENDING,
    });
    const saved = await this.notifRepo.save(notification);

    // Queue for async delivery
    await this.notifQueue.add('deliver', { notificationId: saved.id }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 60_000 },
    });

    return saved;
  }

  async deliver(notificationId: string) {
    const notif = await this.notifRepo.findOne({ where: { id: notificationId } });
    if (!notif) {
      this.logger.warn(`Notification ${notificationId} not found`);
      return;
    }

    let success = false;
    switch (notif.channel) {
      case NotificationChannel.EMAIL:
        success = await this.email.send({
          to: [notif.userId || ''],
          subject: notif.title,
          html: notif.body,
        } as EmailPayload);
        break;
      case NotificationChannel.SMS:
        success = await this.sms.send({
          to: notif.userId || '',
          message: `${notif.title}: ${notif.body}`,
        } as SmsPayload);
        break;
      case NotificationChannel.PUSH:
        success = await this.push.send({
          tokens: [notif.userId || ''],
          title: notif.title,
          body: notif.body,
          data: notif.data as Record<string, string>,
        } as PushPayload);
        break;
      case NotificationChannel.IN_APP:
        // In-app notifications are "sent" immediately (just saved to DB)
        success = true;
        break;
    }

    notif.status = success ? NotificationStatus.SENT : NotificationStatus.FAILED;
    notif.sentAt = new Date();
    if (!success) {
      notif.retryCount += 1;
      notif.errorMessage = 'Delivery failed';
    }
    await this.notifRepo.save(notif);
  }

  async getUserNotifications(tenantId: string, userId: string, query: {
    status?: NotificationStatus;
    event?: NotificationEvent;
    unreadOnly?: boolean;
    page?: number;
    limit?: number;
  }) {
    const qb = this.notifRepo.createQueryBuilder('n')
      .where('n.tenantId = :tenantId', { tenantId })
      .andWhere('n.userId = :userId', { userId });

    if (query.status) qb.andWhere('n.status = :status', { status: query.status });
    if (query.event) qb.andWhere('n.event = :event', { event: query.event });
    if (query.unreadOnly) qb.andWhere('n.status != :readStatus', { readStatus: NotificationStatus.READ });

    const page = query.page || 1;
    const limit = Math.min(query.limit || 50, 100);
    qb.orderBy('n.createdAt', 'DESC').skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, unread: data.filter(n => n.status !== NotificationStatus.READ).length, page, limit };
  }

  async markAsRead(tenantId: string, notificationId: string): Promise<void> {
    await this.notifRepo.update(
      { id: notificationId, tenantId },
      { status: NotificationStatus.READ, readAt: new Date() },
    );
  }

  async markAllAsRead(tenantId: string, userId: string): Promise<void> {
    await this.notifRepo.update(
      { tenantId, userId, status: NotificationStatus.SENT },
      { status: NotificationStatus.READ, readAt: new Date() },
    );
  }

  async getUnreadCount(tenantId: string, userId: string): Promise<number> {
    return this.notifRepo.count({
      where: { tenantId, userId, status: NotificationStatus.SENT },
    });
  }

  // ========== CONVENIENCE METHODS FOR BUSINESS EVENTS ==========

  async notifyWOAssigned(tenantId: string, technicianId: string, woNumber: string) {
    return this.send({
      tenantId, userId: technicianId, event: NotificationEvent.WO_ASSIGNED,
      channel: NotificationChannel.IN_APP,
      title: 'Work Order Assigned',
      body: `WO ${woNumber} has been assigned to you`,
      referenceType: 'work_order', referenceId: woNumber,
    });
  }

  async notifySLAbreached(tenantId: string, userId: string, contractName: string, woNumber: string) {
    return this.send({
      tenantId, userId, event: NotificationEvent.SLA_BREACHED,
      channel: NotificationChannel.EMAIL,
      title: 'SLA Breach Alert',
      body: `SLA breached on contract "${contractName}" for WO ${woNumber}`,
      referenceType: 'contract', referenceId: contractName,
    });
  }

  async notifyLowStock(tenantId: string, managerId: string, itemName: string, currentStock: number) {
    return this.send({
      tenantId, userId: managerId, event: NotificationEvent.LOW_STOCK,
      channel: NotificationChannel.IN_APP,
      title: 'Low Stock Alert',
      body: `"${itemName}" is low (${currentStock} remaining). Please reorder.`,
      referenceType: 'inventory', referenceId: itemName,
    });
  }

  async notifyWOReadyForValidation(tenantId: string, woNumber: string) {
    return this.notifyRole(tenantId, [UserRole.PROCUREMENT], {
      event: NotificationEvent.INVOICE_READY_FOR_VALIDATION,
      title: 'WO Ready for Vendor Validation',
      body: `Work order ${woNumber} has been approved and needs vendor validation before invoicing.`,
      referenceType: 'work_order',
      referenceId: woNumber,
    });
  }

  async notifyWOReadyForInvoice(tenantId: string, woNumber: string) {
    return this.notifyRole(tenantId, [UserRole.FINANCE], {
      event: NotificationEvent.WO_READY_FOR_INVOICE,
      title: 'WO Ready for Invoice',
      body: `Work order ${woNumber} has been vendor-validated and is ready for invoice generation.`,
      referenceType: 'work_order',
      referenceId: woNumber,
    });
  }
}
