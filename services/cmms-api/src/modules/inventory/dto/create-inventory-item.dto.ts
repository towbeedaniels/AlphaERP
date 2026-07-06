import {
  IsString, IsOptional, IsEnum, IsUUID, IsNumber, IsBoolean, Min, IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InventoryCategory } from '../../../database/entities/inventory-item.entity';

export class CreateInventoryItemDto {
  @IsString()
  tenantId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  itemCode?: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: InventoryCategory })
  @IsEnum(InventoryCategory)
  category: InventoryCategory;

  @ApiProperty()
  @IsUUID()
  siteId: string;

  @ApiProperty()
  @IsString()
  unit: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  unitPrice?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  reorderPoint?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  reorderQuantity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxStockLevel?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  leadTimeDays?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isStockable?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  expiryTracking?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  batchTracking?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  preferredSupplierId?: string;

  @ApiProperty()
  @IsString()
  createdBy: string;
}
