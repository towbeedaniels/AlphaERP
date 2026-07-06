import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { CacheModule } from '@nestjs/cache-manager';
import { APP_GUARD } from '@nestjs/core';
import { WorkOrdersModule } from './modules/work-orders/work-orders.module';
import { AssetsModule } from './modules/assets/assets.module';
import { PmSchedulingModule } from './modules/pm-scheduling/pm-scheduling.module';
import { ContractsModule } from './modules/contracts/contracts.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { ProcurementModule } from './modules/procurement/procurement.module';
import { ReportingModule } from './modules/reporting/reporting.module';
import { TenancyModule } from './modules/tenancy/tenancy.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AuthModule } from './modules/auth/auth.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { WorkRequestsModule } from './modules/work-requests/work-requests.module';
import { ApprovalModule } from './modules/approval/approval.module';
import { TimelineModule } from './modules/timeline/timeline.module';
import { FinanceModule } from './modules/finance/finance.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get('DB_PORT', 5432),
        username: config.get('DB_USER', 'alphaerp'),
        password: config.get('DB_PASSWORD', 'alphaerp_dev'),
        database: config.get('DB_NAME', 'alphaerp'),
        autoLoadEntities: true,
        synchronize: config.get('NODE_ENV') !== 'production',
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('REDIS_HOST', 'localhost'),
          port: config.get('REDIS_PORT', 6379),
        },
      }),
    }),
    CacheModule.register({ isGlobal: true, ttl: 300 }),
    AuthModule,
    WorkOrdersModule,
    AssetsModule,
    PmSchedulingModule,
    ContractsModule,
    InventoryModule,
    ProcurementModule,
    ReportingModule,
    TenancyModule,
    NotificationsModule,
    WorkRequestsModule,
    ApprovalModule,
    TimelineModule,
    FinanceModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
