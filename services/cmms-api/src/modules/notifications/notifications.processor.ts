import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Processor('notifications')
export class NotificationsProcessor {
  private readonly logger = new Logger(NotificationsProcessor.name);

  constructor(private readonly notifService: NotificationsService) {}

  @Process('deliver')
  async handleDeliver(job: Job) {
    this.logger.log(`Delivering notification ${job.data.notificationId}`);
    await this.notifService.deliver(job.data.notificationId);
    this.logger.log(`Delivered notification ${job.data.notificationId}`);
  }
}
