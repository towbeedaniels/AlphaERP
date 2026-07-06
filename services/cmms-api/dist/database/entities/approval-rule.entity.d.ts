export declare enum ApprovalDocumentType {
    WORK_REQUEST = "work_request",
    WORK_ORDER = "work_order",
    PURCHASE_ORDER = "purchase_order",
    REQUISITION = "requisition",
    CONTRACT = "contract"
}
export declare enum ApprovalLevelName {
    HEAD_OF_DEPARTMENT = "head_of_department",
    MANAGING_DIRECTOR = "managing_director",
    FINANCE_REVIEW = "finance_review",
    CONTRACT_REVIEW = "contract_review"
}
export declare class ApprovalRule {
    id: string;
    tenantId: string;
    name: string;
    description: string;
    documentType: ApprovalDocumentType;
    amountMin: number;
    amountMax: number;
    levelCount: number;
    levelName1: ApprovalLevelName;
    levelName2: ApprovalLevelName;
    priority: number;
    isActive: boolean;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}
