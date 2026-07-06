import {
  IsString, IsOptional, IsNumber, IsArray, IsObject, Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CompleteWorkOrderDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resolutionNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  actualLaborHours?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  laborCost?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  partsCost?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  subconCost?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  otherCost?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  checklist?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  signature?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  photos?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  causeCategory?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  failureCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  downtimeMinutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  completedBy?: string;
}
