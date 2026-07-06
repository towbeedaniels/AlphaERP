import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly service;
    constructor(service: NotificationsService);
    getUserNotifications(tenantId: string, userId: string, query: any): Promise<{
        data: import("../../database/entities/notification.entity").Notification[];
        total: number;
        unread: number;
        page: number;
        limit: number;
    }>;
    getUnreadCount(tenantId: string, userId: string): Promise<number>;
    markAsRead(tenantId: string, id: string): Promise<void>;
    markAllAsRead(tenantId: string, userId: string): Promise<void>;
}
