import {
  Controller, Get, Post, Body, Param, Query, Headers, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReportingService } from './reporting.service';

@ApiTags('Reporting')
@Controller({ path: 'reporting', version: '1' })
export class ReportingController {
  constructor(private readonly service: ReportingService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get FM KPIs dashboard (MTTR, MTBF, PM compliance, etc)' })
  getDashboard(
    @Headers('X-Tenant-ID') tenantId: string,
    @Query('site_id') siteId: string,
    @Query('client_id') clientId: string,
    @Query('from') fromStr: string,
    @Query('to') toStr: string,
  ) {
    const to = toStr ? new Date(toStr) : new Date();
    const from = fromStr ? new Date(fromStr) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
    return this.service.getFMDashboard(tenantId, { siteId, clientId, fromDate: from, toDate: to });
  }

  @Get('trends/work-orders')
  @ApiOperation({ summary: 'Get work order trend data' })
  getWOTrend(
    @Headers('X-Tenant-ID') tenantId: string,
    @Query('site_id') siteId: string,
    @Query('client_id') clientId: string,
    @Query('from') fromStr: string,
    @Query('to') toStr: string,
    @Query('group_by') groupBy: 'day' | 'week' | 'month' = 'month',
  ) {
    const to = toStr ? new Date(toStr) : new Date();
    const from = fromStr ? new Date(fromStr) : new Date(to.getTime() - 90 * 24 * 60 * 60 * 1000);
    return this.service.getWOTrend(tenantId, { siteId, clientId, fromDate: from, toDate: to, groupBy });
  }

  @Get('portfolio')
  @ApiOperation({ summary: 'Get portfolio dashboard summary' })
  getPortfolio(
    @Headers('X-Tenant-ID') tenantId: string,
    @Query('site_id') siteId: string,
    @Query('client_id') clientId: string,
  ) {
    return this.service.getPortfolioDashboard(tenantId, { siteId, clientId });
  }

  @Get('export/:type')
  @ApiOperation({ summary: 'Export report data' })
  exportData(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('type') reportType: string,
    @Query('site_id') siteId: string,
    @Query('client_id') clientId: string,
    @Query('from') fromStr: string,
    @Query('to') toStr: string,
    @Query('format') format: 'csv' | 'excel' | 'pdf' = 'csv',
  ) {
    const to = toStr ? new Date(toStr) : new Date();
    const from = fromStr ? new Date(fromStr) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
    return this.service.getExportData(tenantId, reportType, {
      fromDate: from, toDate: to, siteId, clientId, format,
    });
  }
}
