import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';

@Processor('pm-scheduler')
export class PmSchedulerProcessor {
  private readonly logger = new Logger(PmSchedulerProcessor.name);

  @Process('check-due')
  async handleCheckDue(job: Job) {
    this.logger.log(`Checking due PM schedules`);
    // TODO: Query schedules where nextDueDate <= now
    // Generate work orders for each due schedule
  }

  @Process('generate-wo')
  async handleGenerateWo(job: Job) {
    this.logger.log(`Generating PM work order for schedule ${job.data.scheduleId}`);
    // TODO:
    // 1. Load PM schedule with asset/site/client info
    // 2. Create work order from template
    // 3. Assign to default team
    // 4. Update PM schedule: lastDoneDate, nextDueDate, totalWoGenerated++
  }
}
