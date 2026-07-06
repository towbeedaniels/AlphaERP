export interface PushPayload {
    tokens: string[];
    title: string;
    body: string;
    data?: Record<string, string>;
}
export declare class PushProvider {
    private readonly logger;
    send(payload: PushPayload): Promise<boolean>;
}
