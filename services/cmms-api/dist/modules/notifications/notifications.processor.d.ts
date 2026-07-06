import { Job } from 'bull';
import { NotificationsService } from './notifications.service';
export declare class NotificationsProcessor {
    private readonly notifService;
    private readonly logger;
    constructor(notifService: NotificationsService);
    handleDeliver(job: Job): Promise<void>;
}
