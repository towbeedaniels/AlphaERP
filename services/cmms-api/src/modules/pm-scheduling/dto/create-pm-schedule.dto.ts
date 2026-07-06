import {
  IsString, IsOptional, IsEnum, IsUUID, IsNumber, IsBoolean, IsObject, Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PMFrequency, PMTriggerType } from '../../../database/entities/pm-schedule.entity';

export class CreatePmScheduleDto {
  @ApiProperty()
  @IsString()
  tenantId: string;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsUUID()
  assetId: string;

  @ApiProperty()
  @IsUUID()
  siteId: string;

  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty({ enum: PMTriggerType })
  @IsEnum(PMTriggerType)
  triggerType: PMTriggerType;

  @ApiPropertyOptional({ enum: PMFrequency })
  @IsOptional()
  @IsEnum(PMFrequency)
  frequency?: PMFrequency;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(1)
  customIntervalDays?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  meterThreshold?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  meterType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  conditionCriteria?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedDurationMinutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assignedTeam?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  checklist?: Record<string, any>;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  autoGenerateWo?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  generateWoDaysBefore?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  slaHours?: number;

  @ApiProperty()
  @IsString()
  createdBy: string;
}
