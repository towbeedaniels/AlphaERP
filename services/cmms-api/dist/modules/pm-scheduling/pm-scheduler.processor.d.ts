import { Job } from 'bull';
export declare class PmSchedulerProcessor {
    private readonly logger;
    handleCheckDue(job: Job): Promise<void>;
    handleGenerateWo(job: Job): Promise<void>;
}
