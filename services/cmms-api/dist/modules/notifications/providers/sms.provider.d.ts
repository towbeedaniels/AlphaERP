export interface SmsPayload {
    to: string;
    message: string;
}
export declare class SmsProvider {
    private readonly logger;
    send(payload: SmsPayload): Promise<boolean>;
}
