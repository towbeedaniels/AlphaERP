import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkRequest } from '../../database/entities/work-request.entity';
import { WorkOrder } from '../../database/entities/work-order.entity';
import { WorkRequestsService } from './work-requests.service';
import { WorkRequestsController } from './work-requests.controller';
import { ApprovalModule } from '../approval/approval.module';
import { TimelineModule } from '../timeline/timeline.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkRequest, WorkOrder]),
    ApprovalModule,
    TimelineModule,
    NotificationsModule,
  ],
  controllers: [WorkRequestsController],
  providers: [WorkRequestsService],
  exports: [WorkRequestsService],
})
export class WorkRequestsModule {}
