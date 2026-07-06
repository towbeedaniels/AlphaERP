"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PmSchedulingModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const bull_1 = require("@nestjs/bull");
const pm_schedule_entity_1 = require("../../database/entities/pm-schedule.entity");
const pm_scheduling_service_1 = require("./pm-scheduling.service");
const pm_scheduling_controller_1 = require("./pm-scheduling.controller");
const pm_scheduler_processor_1 = require("./pm-scheduler.processor");
let PmSchedulingModule = class PmSchedulingModule {
};
exports.PmSchedulingModule = PmSchedulingModule;
exports.PmSchedulingModule = PmSchedulingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([pm_schedule_entity_1.PmSchedule]),
            bull_1.BullModule.registerQueue({ name: 'pm-scheduler' }),
        ],
        controllers: [pm_scheduling_controller_1.PmSchedulingController],
        providers: [pm_scheduling_service_1.PmSchedulingService, pm_scheduler_processor_1.PmSchedulerProcessor],
        exports: [pm_scheduling_service_1.PmSchedulingService],
    })
], PmSchedulingModule);
//# sourceMappingURL=pm-scheduling.module.js.map