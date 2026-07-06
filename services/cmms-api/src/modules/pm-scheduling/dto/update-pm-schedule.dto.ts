import { PartialType } from '@nestjs/swagger';
import { CreatePmScheduleDto } from './create-pm-schedule.dto';

export class UpdatePmScheduleDto extends PartialType(CreatePmScheduleDto) {}
