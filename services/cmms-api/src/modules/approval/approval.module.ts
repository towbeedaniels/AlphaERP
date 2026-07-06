import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApprovalRule } from '../../database/entities/approval-rule.entity';
import { ApprovalRecord } from '../../database/entities/approval-record.entity';
import { User } from '../../database/entities/user.entity';
import { WorkRequest } from '../../database/entities/work-request.entity';
import { ApprovalService } from './approval.service';
import { ApprovalController } from './approval.controller';
import { TimelineModule } from '../timeline/timeline.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApprovalRule, ApprovalRecord, User, WorkRequest]),
    TimelineModule,
  ],
  controllers: [ApprovalController],
  providers: [ApprovalService],
  exports: [ApprovalService],
})
export class ApprovalModule {}
