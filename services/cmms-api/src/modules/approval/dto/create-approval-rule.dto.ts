import {
  IsString, IsOptional, IsEnum, IsNumber, IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ApprovalDocumentType, ApprovalLevelName,
} from '../../../database/entities/approval-rule.entity';

export class CreateApprovalRuleDto {
  @ApiProperty()
  @IsString()
  tenantId: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: ApprovalDocumentType })
  @IsEnum(ApprovalDocumentType)
  documentType: ApprovalDocumentType;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  amountMin?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  amountMax?: number;

  @ApiProperty()
  @IsNumber()
  levelCount: number;

  @ApiProperty({ enum: ApprovalLevelName })
  @IsEnum(ApprovalLevelName)
  levelName1: ApprovalLevelName;

  @ApiPropertyOptional({ enum: ApprovalLevelName })
  @IsOptional()
  @IsEnum(ApprovalLevelName)
  levelName2?: ApprovalLevelName;

  @ApiPropertyOptional({ default: 100 })
  @IsOptional()
  @IsNumber()
  priority?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty()
  @IsString()
  createdBy: string;
}
