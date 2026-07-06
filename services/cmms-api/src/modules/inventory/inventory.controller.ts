import {
  Controller, Get, Post, Put, Body, Param, Query, Headers, ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { CreateInventoryItemDto } from './dto/create-inventory-item.dto';
import { UpdateInventoryItemDto } from './dto/update-inventory-item.dto';

@ApiTags('Inventory')
@Controller({ path: 'inventory', version: '1' })
export class InventoryController {
  constructor(private readonly service: InventoryService) {}

  @Post()
  @ApiOperation({ summary: 'Create inventory item' })
  create(@Headers('X-Tenant-ID') tenantId: string, @Body() dto: CreateInventoryItemDto) {
    return this.service.create({ ...dto, tenantId });
  }

  @Get()
  @ApiOperation({ summary: 'List inventory items' })
  findAll(@Headers('X-Tenant-ID') tenantId: string, @Query() query: any) {
    return this.service.findAll(tenantId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get inventory item' })
  findOne(@Headers('X-Tenant-ID') tenantId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update inventory item' })
  update(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateInventoryItemDto,
  ) {
    return this.service.update(tenantId, id, dto);
  }

  @Post(':id/receive')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Receive stock into inventory' })
  receiveStock(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('quantity') quantity: number,
    @Body('unit_cost') unitCost: number,
    @Body('user_id') userId: string,
  ) {
    return this.service.receiveStock(tenantId, id, quantity, unitCost, userId);
  }

  @Post(':id/issue')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Issue stock from inventory' })
  issueStock(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('quantity') quantity: number,
    @Body('user_id') userId: string,
  ) {
    return this.service.issueStock(tenantId, id, quantity, userId);
  }

  @Post(':id/reserve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reserve stock for work order' })
  reserveStock(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('quantity') quantity: number,
    @Body('user_id') userId: string,
  ) {
    return this.service.reserveStock(tenantId, id, quantity, userId);
  }

  @Post(':id/release-reserve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Release reserved stock' })
  releaseReserved(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('quantity') quantity: number,
    @Body('user_id') userId: string,
  ) {
    return this.service.releaseReservedStock(tenantId, id, quantity, userId);
  }

  @Get('reorder/check')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check items needing reorder' })
  checkReorder(@Headers('X-Tenant-ID') tenantId: string) {
    return this.service.checkAutoReorder(tenantId);
  }
}
