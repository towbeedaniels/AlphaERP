import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { PmSchedule } from '../../database/entities/pm-schedule.entity';
import { PmSchedulingService } from './pm-scheduling.service';
import { PmSchedulingController } from './pm-scheduling.controller';
import { PmSchedulerProcessor } from './pm-scheduler.processor';

@Module({
  imports: [
    TypeOrmModule.forFeature([PmSchedule]),
    BullModule.registerQueue({ name: 'pm-scheduler' }),
  ],
  controllers: [PmSchedulingController],
  providers: [PmSchedulingService, PmSchedulerProcessor],
  exports: [PmSchedulingService],
})
export class PmSchedulingModule {}
