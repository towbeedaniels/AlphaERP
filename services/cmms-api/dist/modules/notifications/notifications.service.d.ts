import { Repository } from 'typeorm';
import { Queue } from 'bull';
import { Notification, NotificationChannel, NotificationStatus, NotificationEvent } from '../../database/entities/notification.entity';
import { User } from '../../database/entities/user.entity';
import { EmailProvider } from './providers/email.provider';
import { SmsProvider } from './providers/sms.provider';
import { PushProvider } from './providers/push.provider';
export declare class NotificationsService {
    private notifRepo;
    private userRepo;
    private notifQueue;
    private email;
    private sms;
    private push;
    private readonly logger;
    constructor(notifRepo: Repository<Notification>, userRepo: Repository<User>, notifQueue: Queue, email: EmailProvider, sms: SmsProvider, push: PushProvider);
    private notifyRole;
    send(dto: {
        tenantId: string;
        userId?: string;
        event: NotificationEvent;
        channel: NotificationChannel;
        title: string;
        body: string;
        data?: Record<string, any>;
        referenceType?: string;
        referenceId?: string;
    }): Promise<Notification>;
    deliver(notificationId: string): Promise<void>;
    getUserNotifications(tenantId: string, userId: string, query: {
        status?: NotificationStatus;
        event?: NotificationEvent;
        unreadOnly?: boolean;
        page?: number;
        limit?: number;
    }): Promise<{
        data: Notification[];
        total: number;
        unread: number;
        page: number;
        limit: number;
    }>;
    markAsRead(tenantId: string, notificationId: string): Promise<void>;
    markAllAsRead(tenantId: string, userId: string): Promise<void>;
    getUnreadCount(tenantId: string, userId: string): Promise<number>;
    notifyWOAssigned(tenantId: string, technicianId: string, woNumber: string): Promise<Notification>;
    notifySLAbreached(tenantId: string, userId: string, contractName: string, woNumber: string): Promise<Notification>;
    notifyLowStock(tenantId: string, managerId: string, itemName: string, currentStock: number): Promise<Notification>;
    notifyWOReadyForValidation(tenantId: string, woNumber: string): Promise<Notification[]>;
    notifyWOReadyForInvoice(tenantId: string, woNumber: string): Promise<Notification[]>;
}
