import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

export enum DevicePlatform {
  ANDROID = 'android',
  IOS = 'ios',
}

export enum DeviceStatus {
  ACTIVE = 'active',
  BLOCKED = 'blocked',
  WIPED = 'wiped',
}

@Entity('devices')
@Index(['tenantId', 'userId'])
@Index(['deviceId'])
export class Device {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  tenantId: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'device_id', unique: true })
  deviceId: string;

  @Column({ type: 'enum', enum: DevicePlatform })
  platform: DevicePlatform;

  @Column({ type: 'enum', enum: DeviceStatus, default: DeviceStatus.ACTIVE })
  status: DeviceStatus;

  @Column({ name: 'fcm_token', nullable: true })
  fcmToken: string;

  @Column({ name: 'app_version', nullable: true })
  appVersion: string;

  @Column({ name: 'last_sync_at', type: 'timestamptz', nullable: true })
  lastSyncAt: Date;

  @Column({ name: 'last_ip', nullable: true })
  lastIp: string;

  @Column({ name: 'data_usage_bytes', type: 'bigint', default: 0 })
  dataUsageBytes: number;

  @Column({ name: 'sync_interval_minutes', type: 'int', default: 15 })
  syncIntervalMinutes: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
