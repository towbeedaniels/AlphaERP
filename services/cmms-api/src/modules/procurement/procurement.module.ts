import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { Supplier } from '../../database/entities/supplier.entity';
import { Requisition } from '../../database/entities/requisition.entity';
import { PurchaseOrder } from '../../database/entities/purchase-order.entity';
import { GoodsReceipt } from '../../database/entities/goods-receipt.entity';
import { ProcurementService } from './procurement.service';
import { ProcurementController } from './procurement.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Supplier, Requisition, PurchaseOrder, GoodsReceipt]),
    BullModule.registerQueue({ name: 'procurement' }),
  ],
  controllers: [ProcurementController],
  providers: [ProcurementService],
  exports: [ProcurementService],
})
export class ProcurementModule {}
