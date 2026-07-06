export interface EmailPayload {
    to: string[];
    cc?: string[];
    bcc?: string[];
    subject: string;
    html: string;
    attachments?: Array<{
        filename: string;
        content: string;
        encoding?: string;
    }>;
}
export declare class EmailProvider {
    private readonly logger;
    send(payload: EmailPayload): Promise<boolean>;
}
