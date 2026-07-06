import { FinanceService } from './finance.service';
export declare class FinanceController {
    private readonly financeService;
    constructor(financeService: FinanceService);
    listAccounts(req: any, accountType?: string): Promise<any>;
    getAccount(req: any, id: string): Promise<any>;
    createAccount(req: any, dto: any): Promise<any>;
    listJournalEntries(req: any, query: any): Promise<any>;
    getJournalEntry(req: any, id: string): Promise<any>;
    reverseJournalEntry(req: any, id: string, body: {
        reason: string;
    }): Promise<any>;
    listInvoices(req: any, query: any): Promise<any>;
    getInvoice(req: any, id: string): Promise<any>;
    getTaxRates(req: any, countryCode?: string, taxType?: string): Promise<any>;
    getWHTMatrix(req: any, countryCode?: string): Promise<any>;
    getPAYEBrackets(req: any, countryCode?: string, asOf?: string): Promise<any>;
    computePAYE(req: any, body: {
        grossPay: string;
        countryCode?: string;
    }): Promise<any>;
    computeDeductions(req: any, body: {
        grossPay: string;
        countryCode?: string;
    }): Promise<any>;
    getTrialBalance(req: any, asOf?: string): Promise<any>;
    getProfitLoss(req: any, from?: string, to?: string): Promise<any>;
    getBalanceSheet(req: any, asOf?: string): Promise<any>;
    listTransmissions(req: any, query: any): Promise<any>;
    getTransmission(req: any, id: string): Promise<any>;
    retryTransmission(req: any, id: string): Promise<any>;
}
