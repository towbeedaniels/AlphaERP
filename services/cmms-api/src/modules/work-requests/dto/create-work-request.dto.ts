import {
  IsString, IsOptional, IsEnum, IsNumber, IsArray, IsUUID, Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  WorkRequestType, WorkRequestPriority,
} from '../../../database/entities/work-request.entity';

export class CreateWorkRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional({ enum: WorkRequestType, default: WorkRequestType.CORRECTIVE })
  @IsOptional()
  @IsEnum(WorkRequestType)
  type?: WorkRequestType;

  @ApiPropertyOptional({ enum: WorkRequestPriority, default: WorkRequestPriority.MEDIUM })
  @IsOptional()
  @IsEnum(WorkRequestPriority)
  priority?: WorkRequestPriority;

  @ApiProperty()
  @IsUUID()
  siteId: string;

  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contractId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assetId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  cpReviewerId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  auditorId?: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  estimatedAmount: number;

  @ApiPropertyOptional({ default: 'NGN' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  attachments?: string[];

  @ApiProperty()
  @IsString()
  requesterName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  requesterEmail?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  requesterPhone?: string;

  @ApiProperty()
  @IsString()
  createdBy: string;
}

export class UpdateWorkRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: WorkRequestType })
  @IsOptional()
  @IsEnum(WorkRequestType)
  type?: WorkRequestType;

  @ApiPropertyOptional({ enum: WorkRequestPriority })
  @IsOptional()
  @IsEnum(WorkRequestPriority)
  priority?: WorkRequestPriority;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assetId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  estimatedAmount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  cpReviewerId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  auditorId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  attachments?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  updatedBy?: string;
}
