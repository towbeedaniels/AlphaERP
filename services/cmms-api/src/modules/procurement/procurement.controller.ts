import {
  Controller, Get, Post, Put, Body, Param, Query, Headers,
  ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProcurementService } from './procurement.service';

@ApiTags('Procurement')
@Controller({ path: 'procurement', version: '1' })
export class ProcurementController {
  constructor(private readonly service: ProcurementService) {}

  // ========== SUPPLIERS ==========

  @Post('suppliers')
  @ApiOperation({ summary: 'Create supplier' })
  createSupplier(@Headers('X-Tenant-ID') tenantId: string, @Body() dto: any) {
    return this.service.createSupplier({ ...dto, tenantId });
  }

  @Get('suppliers')
  @ApiOperation({ summary: 'List suppliers' })
  findAllSuppliers(@Headers('X-Tenant-ID') tenantId: string, @Query() query: any) {
    return this.service.findAllSuppliers(tenantId, query);
  }

  @Get('suppliers/:id')
  @ApiOperation({ summary: 'Get supplier' })
  findOneSupplier(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.findOneSupplier(tenantId, id);
  }

  @Get('suppliers/:id/performance')
  @ApiOperation({ summary: 'Get supplier performance metrics' })
  supplierPerformance(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.getSupplierPerformance(tenantId, id);
  }

  // ========== REQUISITIONS ==========

  @Post('requisitions')
  @ApiOperation({ summary: 'Create purchase requisition' })
  createRequisition(@Headers('X-Tenant-ID') tenantId: string, @Body() dto: any) {
    return this.service.createRequisition({ ...dto, tenantId });
  }

  @Get('requisitions')
  @ApiOperation({ summary: 'List requisitions' })
  findAllRequisitions(@Headers('X-Tenant-ID') tenantId: string, @Query() query: any) {
    return this.service.findAllRequisitions(tenantId, query);
  }

  @Get('requisitions/:id')
  @ApiOperation({ summary: 'Get requisition' })
  findOneRequisition(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.findOneRequisition(tenantId, id);
  }

  @Post('requisitions/:id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve requisition' })
  approveRequisition(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('approved_by') approvedBy: string,
  ) {
    return this.service.approveRequisition(tenantId, id, approvedBy);
  }

  @Post('requisitions/:id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reject requisition' })
  rejectRequisition(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
    @Body('user_id') userId: string,
  ) {
    return this.service.rejectRequisition(tenantId, id, reason, userId);
  }

  // ========== PURCHASE ORDERS ==========

  @Post('purchase-orders')
  @ApiOperation({ summary: 'Create purchase order' })
  createPurchaseOrder(@Headers('X-Tenant-ID') tenantId: string, @Body() dto: any) {
    return this.service.createPurchaseOrder({ ...dto, tenantId });
  }

  @Get('purchase-orders')
  @ApiOperation({ summary: 'List purchase orders' })
  findAllPurchaseOrders(@Headers('X-Tenant-ID') tenantId: string, @Query() query: any) {
    return this.service.findAllPurchaseOrders(tenantId, query);
  }

  @Get('purchase-orders/:id')
  @ApiOperation({ summary: 'Get purchase order' })
  findOnePurchaseOrder(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.findOnePurchaseOrder(tenantId, id);
  }

  @Post('purchase-orders/:id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve purchase order' })
  approvePO(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('approved_by') approvedBy: string,
  ) {
    return this.service.approvePurchaseOrder(tenantId, id, approvedBy);
  }

  @Post('purchase-orders/:id/send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark PO as sent to supplier' })
  sendPO(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.sendPurchaseOrder(tenantId, id);
  }

  // ========== GOODS RECEIPTS ==========

  @Post('goods-receipts')
  @ApiOperation({ summary: 'Create goods receipt' })
  createGoodsReceipt(@Headers('X-Tenant-ID') tenantId: string, @Body() dto: any) {
    return this.service.createGoodsReceipt({ ...dto, tenantId });
  }

  @Get('goods-receipts')
  @ApiOperation({ summary: 'List goods receipts' })
  findAllGoodsReceipts(@Headers('X-Tenant-ID') tenantId: string, @Query() query: any) {
    return this.service.findAllGoodsReceipts(tenantId, query);
  }

  // ========== THREE-WAY MATCH ==========

  @Post('three-way-match')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Execute three-way match (PO x GRN x Invoice)' })
  threeWayMatch(
    @Headers('X-Tenant-ID') tenantId: string,
    @Body('po_id') poId: string,
    @Body('gr_id') grId: string,
    @Body('invoice_amount') invoiceAmount: number,
  ) {
    return this.service.threeWayMatch(tenantId, poId, grId, invoiceAmount);
  }
}
