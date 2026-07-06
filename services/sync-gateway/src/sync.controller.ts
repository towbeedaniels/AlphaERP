import {
  Controller, Get, Post, Patch, Param, Body, Query, Headers, HttpCode, HttpStatus,
} from '@nestjs/common';
import { SyncService } from './sync.service';

@Controller()
export class SyncController {
  constructor(private readonly sync: SyncService) {}

  @Post('devices/register')
  registerDevice(
    @Headers('X-Tenant-ID') tenantId: string,
    @Body() body: { userId: string; deviceId: string; platform: string; fcmToken?: string; appVersion?: string },
  ) {
    return this.sync.registerDevice({ ...body, tenantId });
  }

  @Post('devices/:deviceId/unregister')
  @HttpCode(HttpStatus.OK)
  unregisterDevice(@Param('deviceId') deviceId: string) {
    return this.sync.unregisterDevice(deviceId);
  }

  @Get('devices/status')
  getDeviceStatus(
    @Headers('X-Tenant-ID') tenantId: string,
    @Headers('X-User-ID') userId: string,
  ) {
    return this.sync.getDeviceSyncStatus(tenantId, userId);
  }

  @Get('changes')
  getChanges(
    @Headers('X-Tenant-ID') tenantId: string,
    @Query('since') since?: string,
  ) {
    return this.sync.getChangesFeed(tenantId, since);
  }

  @Post('push/:db')
  pushChanges(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('db') dbName: string,
    @Body() body: { docs: any[] },
  ) {
    return this.sync.pushChanges(tenantId, dbName, body.docs);
  }

  @Get('doc/:db/:id')
  getDoc(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('db') dbName: string,
    @Param('id') docId: string,
  ) {
    return this.sync.getDoc(tenantId, dbName, docId);
  }

  @Post('sync/:deviceId')
  requestSync(@Param('deviceId') deviceId: string) {
    return this.sync.requestSync(deviceId);
  }

  @Post('device/:deviceId/wipe')
  @HttpCode(HttpStatus.OK)
  wipeDevice(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('deviceId') deviceId: string,
  ) {
    return this.sync.wipeDevice(tenantId, deviceId);
  }

  @Get('usage')
  getDataUsage(@Headers('X-Tenant-ID') tenantId: string) {
    return this.sync.getDataUsage(tenantId);
  }

  @Post('conflicts/:db/:id/resolve')
  resolveConflict(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('db') dbName: string,
    @Param('id') docId: string,
    @Body() body: any,
  ) {
    return this.sync.resolveConflicts(tenantId, dbName, docId, body);
  }
}
