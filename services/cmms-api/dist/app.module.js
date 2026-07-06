"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const bull_1 = require("@nestjs/bull");
const cache_manager_1 = require("@nestjs/cache-manager");
const core_1 = require("@nestjs/core");
const work_orders_module_1 = require("./modules/work-orders/work-orders.module");
const assets_module_1 = require("./modules/assets/assets.module");
const pm_scheduling_module_1 = require("./modules/pm-scheduling/pm-scheduling.module");
const contracts_module_1 = require("./modules/contracts/contracts.module");
const inventory_module_1 = require("./modules/inventory/inventory.module");
const procurement_module_1 = require("./modules/procurement/procurement.module");
const reporting_module_1 = require("./modules/reporting/reporting.module");
const tenancy_module_1 = require("./modules/tenancy/tenancy.module");
const notifications_module_1 = require("./modules/notifications/notifications.module");
const auth_module_1 = require("./modules/auth/auth.module");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const roles_guard_1 = require("./common/guards/roles.guard");
const work_requests_module_1 = require("./modules/work-requests/work-requests.module");
const approval_module_1 = require("./modules/approval/approval.module");
const timeline_module_1 = require("./modules/timeline/timeline.module");
const finance_module_1 = require("./modules/finance/finance.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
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
            bull_1.BullModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    redis: {
                        host: config.get('REDIS_HOST', 'localhost'),
                        port: config.get('REDIS_PORT', 6379),
                    },
                }),
            }),
            cache_manager_1.CacheModule.register({ isGlobal: true, ttl: 300 }),
            auth_module_1.AuthModule,
            work_orders_module_1.WorkOrdersModule,
            assets_module_1.AssetsModule,
            pm_scheduling_module_1.PmSchedulingModule,
            contracts_module_1.ContractsModule,
            inventory_module_1.InventoryModule,
            procurement_module_1.ProcurementModule,
            reporting_module_1.ReportingModule,
            tenancy_module_1.TenancyModule,
            notifications_module_1.NotificationsModule,
            work_requests_module_1.WorkRequestsModule,
            approval_module_1.ApprovalModule,
            timeline_module_1.TimelineModule,
            finance_module_1.FinanceModule,
        ],
        providers: [
            { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard },
            { provide: core_1.APP_GUARD, useClass: roles_guard_1.RolesGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map