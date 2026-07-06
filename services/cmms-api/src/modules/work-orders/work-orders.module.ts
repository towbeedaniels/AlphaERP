import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WorkOrder } from '../../database/entities/work-order.entity';
import { DocumentTimeline } from '../../database/entities/document-timeline.entity';
import { WorkOrdersService } from './work-orders.service';
import { WorkOrdersController } from './work-orders.controller';
import { WorkOrdersProcessor } from './work-orders.processor';
import { TimelineModule } from '../timeline/timeline.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkOrder, DocumentTimeline]),
    BullModule.registerQueue({ name: 'work-orders' }),
    HttpModule.register({
      timeout: 30000,
      maxRedirects: 3,
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_SECRET', 'alphaerp-dev-secret'),
        signOptions: { expiresIn: '24h' },
      }),
    }),
    TimelineModule,
    NotificationsModule,
  ],
  controllers: [WorkOrdersController],
  providers: [WorkOrdersService, WorkOrdersProcessor],
  exports: [WorkOrdersService],
})
export class WorkOrdersModule {}
