"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkOrdersModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const bull_1 = require("@nestjs/bull");
const axios_1 = require("@nestjs/axios");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const work_order_entity_1 = require("../../database/entities/work-order.entity");
const document_timeline_entity_1 = require("../../database/entities/document-timeline.entity");
const work_orders_service_1 = require("./work-orders.service");
const work_orders_controller_1 = require("./work-orders.controller");
const work_orders_processor_1 = require("./work-orders.processor");
const timeline_module_1 = require("../timeline/timeline.module");
const notifications_module_1 = require("../notifications/notifications.module");
let WorkOrdersModule = class WorkOrdersModule {
};
exports.WorkOrdersModule = WorkOrdersModule;
exports.WorkOrdersModule = WorkOrdersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([work_order_entity_1.WorkOrder, document_timeline_entity_1.DocumentTimeline]),
            bull_1.BullModule.registerQueue({ name: 'work-orders' }),
            axios_1.HttpModule.register({
                timeout: 30000,
                maxRedirects: 3,
            }),
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    secret: config.get('JWT_SECRET', 'alphaerp-dev-secret'),
                    signOptions: { expiresIn: '24h' },
                }),
            }),
            timeline_module_1.TimelineModule,
            notifications_module_1.NotificationsModule,
        ],
        controllers: [work_orders_controller_1.WorkOrdersController],
        providers: [work_orders_service_1.WorkOrdersService, work_orders_processor_1.WorkOrdersProcessor],
        exports: [work_orders_service_1.WorkOrdersService],
    })
], WorkOrdersModule);
//# sourceMappingURL=work-orders.module.js.map