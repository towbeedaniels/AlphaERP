import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../database/entities/user.entity';
import { FinanceService } from './finance.service';

@Controller('finance')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.FINANCE, UserRole.SUPER_ADMIN)
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Get('accounts')
  listAccounts(@Req() req: any, @Query('accountType') accountType?: string) {
    return this.financeService.listAccounts(req, accountType);
  }

  @Get('accounts/:id')
  getAccount(@Req() req: any, @Param('id') id: string) {
    return this.financeService.getAccount(req, id);
  }

  @Post('accounts')
  @Roles(UserRole.FINANCE, UserRole.SUPER_ADMIN)
  createAccount(@Req() req: any, @Body() dto: any) {
    return this.financeService.createAccount(req, dto);
  }

  @Get('journals')
  listJournalEntries(@Req() req: any, @Query() query: any) {
    return this.financeService.listJournalEntries(req, query);
  }

  @Get('journals/:id')
  getJournalEntry(@Req() req: any, @Param('id') id: string) {
    return this.financeService.getJournalEntry(req, id);
  }

  @Post('journals/:id/reverse')
  @Roles(UserRole.FINANCE, UserRole.SUPER_ADMIN)
  reverseJournalEntry(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { reason: string },
  ) {
    const reversedBy = req?.user?.sub || '';
    return this.financeService.reverseJournalEntry(req, id, body.reason, reversedBy);
  }

  @Get('invoices')
  listInvoices(@Req() req: any, @Query() query: any) {
    return this.financeService.listInvoices(req, query);
  }

  @Get('invoices/:id')
  getInvoice(@Req() req: any, @Param('id') id: string) {
    return this.financeService.getInvoice(req, id);
  }

  @Get('taxes/rates')
  getTaxRates(@Req() req: any, @Query('countryCode') countryCode?: string, @Query('taxType') taxType?: string) {
    return this.financeService.getTaxRates(req, countryCode, taxType);
  }

  @Get('taxes/wht-matrix')
  getWHTMatrix(@Req() req: any, @Query('countryCode') countryCode?: string) {
    return this.financeService.getWHTMatrix(req, countryCode);
  }

  @Get('taxes/paye-brackets')
  getPAYEBrackets(@Req() req: any, @Query('countryCode') countryCode?: string, @Query('asOf') asOf?: string) {
    return this.financeService.getPAYEBrackets(req, countryCode, asOf);
  }

  @Post('taxes/compute/paye')
  computePAYE(
    @Req() req: any,
    @Body() body: { grossPay: string; countryCode?: string },
  ) {
    return this.financeService.computePAYE(req, body.grossPay, body.countryCode);
  }

  @Post('taxes/compute/deductions')
  computeDeductions(
    @Req() req: any,
    @Body() body: { grossPay: string; countryCode?: string },
  ) {
    return this.financeService.computeDeductions(req, body.grossPay, body.countryCode);
  }

  @Get('reports/trial-balance')
  getTrialBalance(@Req() req: any, @Query('asOf') asOf?: string) {
    return this.financeService.getTrialBalance(req, asOf);
  }

  @Get('reports/profit-loss')
  getProfitLoss(@Req() req: any, @Query('from') from?: string, @Query('to') to?: string) {
    return this.financeService.getProfitLoss(req, from, to);
  }

  @Get('reports/balance-sheet')
  getBalanceSheet(@Req() req: any, @Query('asOf') asOf?: string) {
    return this.financeService.getBalanceSheet(req, asOf);
  }

  @Get('transmissions')
  listTransmissions(@Req() req: any, @Query() query: any) {
    return this.financeService.listTransmissions(req, query);
  }

  @Get('transmissions/:id')
  getTransmission(@Req() req: any, @Param('id') id: string) {
    return this.financeService.getTransmission(req, id);
  }

  @Post('transmissions/:id/retry')
  @Roles(UserRole.FINANCE, UserRole.SUPER_ADMIN)
  retryTransmission(@Req() req: any, @Param('id') id: string) {
    return this.financeService.retryTransmission(req, id);
  }
}
