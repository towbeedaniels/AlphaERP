import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import * as nano from 'nano';
import { Device, DeviceStatus } from './entities/device.entity';

const COUCH_DBS = [
  'work_orders', 'assets', 'inventory', 'contracts',
  'purchase_orders', 'invoices', 'users',
];

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);
  private couch: nano.ServerScope;

  constructor(
    @InjectRepository(Device)
    private deviceRepo: Repository<Device>,
    @InjectQueue('sync')
    private syncQueue: Queue,
  ) {
    this.couch = nano(process.env.COUCHDB_URL || 'http://admin:password@localhost:5984');
  }

  async registerDevice(dto: {
    tenantId: string;
    userId: string;
    deviceId: string;
    platform: string;
    fcmToken?: string;
    appVersion?: string;
  }) {
    let device = await this.deviceRepo.findOne({ where: { deviceId: dto.deviceId } });
    if (device) {
      device.fcmToken = dto.fcmToken || device.fcmToken;
      device.appVersion = dto.appVersion || device.appVersion;
      device.status = DeviceStatus.ACTIVE;
    } else {
      device = this.deviceRepo.create({ ...dto, platform: dto.platform as any });
    }
    return this.deviceRepo.save(device);
  }

  async unregisterDevice(deviceId: string) {
    return this.deviceRepo.update({ deviceId }, { status: DeviceStatus.BLOCKED });
  }

  async getChangesFeed(tenantId: string, sinceSeq?: string) {
    const changes: Record<string, any> = {};
    for (const dbName of COUCH_DBS) {
      const db = this.couch.use(`${tenantId}_${dbName}`);
      try {
        const feed = await db.changes({ since: sinceSeq || '0', include_docs: false, limit: 1000 });
        changes[dbName] = feed;
      } catch (err: any) {
        this.logger.warn(`CouchDB changes failed for ${dbName}: ${err.message}`);
        changes[dbName] = { last_seq: '0', results: [] };
      }
    }
    return changes;
  }

  async pushChanges(tenantId: string, dbName: string, docs: any[]) {
    const db = this.couch.use(`${tenantId}_${dbName}`);
    const response = await db.bulk({ docs });
    return response;
  }

  async getDoc(tenantId: string, dbName: string, docId: string) {
    const db = this.couch.use(`${tenantId}_${dbName}`);
    return db.get(docId);
  }

  async resolveConflicts(tenantId: string, dbName: string, docId: string, resolution: any) {
    const db = this.couch.use(`${tenantId}_${dbName}`);
    const current = await db.get(docId);
    resolution._rev = current._rev;
    await db.insert(resolution);
  }

  async requestSync(deviceId: string) {
    const device = await this.deviceRepo.findOne({ where: { deviceId } });
    if (!device) throw new Error('Device not found');
    device.lastSyncAt = new Date();
    await this.deviceRepo.save(device);
    await this.syncQueue.add('process-sync', { deviceId, tenantId: device.tenantId }, {
      attempts: 2,
      backoff: { type: 'fixed', delay: 10_000 },
    });
    return { status: 'queued' };
  }

  async getDeviceSyncStatus(tenantId: string, userId: string) {
    const devices = await this.deviceRepo.find({ where: { tenantId, userId } });
    return devices.map(d => ({
      deviceId: d.deviceId,
      platform: d.platform,
      status: d.status,
      lastSyncAt: d.lastSyncAt,
      appVersion: d.appVersion,
      dataUsage: d.dataUsageBytes,
      syncInterval: d.syncIntervalMinutes,
    }));
  }

  async wipeDevice(tenantId: string, deviceId: string) {
    await this.deviceRepo.update({ tenantId, deviceId }, { status: DeviceStatus.WIPED });
    // TODO: send remote wipe command via FCM
    this.logger.warn(`Remote wipe triggered for device ${deviceId}`);
  }

  async getDataUsage(tenantId: string) {
    const result = await this.deviceRepo
      .createQueryBuilder('d')
      .select('SUM(d.dataUsageBytes)', 'totalBytes')
      .addSelect('COUNT(d.id)', 'deviceCount')
      .where('d.tenantId = :tenantId', { tenantId })
      .getRawOne();
    return result;
  }
}
