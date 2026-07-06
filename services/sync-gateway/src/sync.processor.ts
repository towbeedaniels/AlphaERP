import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';

@Processor('sync')
export class SyncProcessor {
  private readonly logger = new Logger(SyncProcessor.name);

  constructor() {}

  @Process('process-sync')
  async handleSync(job: Job) {
    this.logger.log(`Processing sync for device ${job.data.deviceId}`);
    // TODO: compute delta, filter by tenant, push changes to CouchDB + mobile
    this.logger.log(`Sync complete for device ${job.data.deviceId}`);
  }
}
