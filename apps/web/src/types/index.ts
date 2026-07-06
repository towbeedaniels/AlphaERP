export interface User {
  id: string; tenantId: string; email: string; firstName: string; lastName: string;
  role: string; clientId: string | null; siteIds: string[]; phone?: string; isActive?: boolean;
  avatar?: string; createdAt?: string; updatedAt?: string; lastLogin?: string;
}

export interface AuthResponse { accessToken: string; refreshToken: string; user: User; }

export interface PaginatedResponse<T> { data: T[]; total: number; page: number; limit: number; }

export type WOStatus = 'open' | 'assigned' | 'in_progress' | 'completed' | 'approved' | 'cancelled';
export type WOPriority = 'low' | 'medium' | 'high' | 'critical' | 'emergency';

export interface WorkOrder {
  id: string; tenantId: string; workOrderNumber: string; title: string; description: string;
  status: WOStatus; priority: WOPriority;
  type?: 'corrective' | 'preventive' | 'predictive' | 'emergency' | 'inspection' | 'installation' | 'customer_request';
  assetId: string | null; assetName?: string; siteId: string | null; siteName?: string;
  assignedToId: string | null; assignedToName?: string; assignedTeam?: string;
  clientId: string | null; contractId: string | null;
  scheduledStart: string | null; scheduledEnd: string | null;
  startedAt: string | null; completedAt: string | null;
  estimatedHours: number | null; actualHours: number | null;
  laborCost?: number; partsCost?: number; subconCost?: number; totalCost?: number;
  resolutionNotes?: string; causeCategory?: string; failureCode?: string; downtimeMinutes?: number;
  slaDeadline?: string; slaBreached?: boolean; slaPenalty?: number;
  pmScheduleId?: string; isInvoiced?: boolean; invoiceId?: string; invoiceNumber?: string;
  isVendorValidated?: boolean; vendorValidatedBy?: string; vendorValidatedAt?: string;
  checklist?: Record<string, unknown>; signature?: Record<string, unknown>; photos?: string[];
  createdBy?: string; updatedBy?: string; completedBy?: string; approvedBy?: string;
  approvedAt?: string; createdAt: string; updatedAt: string;
}

export type AssetStatus = 'operational' | 'under_maintenance' | 'broken' | 'decommissioned' | 'active' | 'inactive' | 'on_loan';
export type AssetCategory = 'hvac' | 'electrical' | 'plumbing' | 'fire_safety' | 'security' | 'structural'
  | 'it_equipment' | 'furniture' | 'vehicle' | 'grounds' | 'other';

export interface Asset {
  id: string; tenantId: string; assetCode: string; name: string; description?: string;
  category: AssetCategory; status: AssetStatus;
  siteId: string; siteName?: string; clientId: string | null;
  parentAssetId: string | null; parentAssetName?: string;
  manufacturer: string | null; model: string | null; serialNumber: string | null; barcode?: string;
  location: string | null; floor?: string; room?: string;
  installDate: string | null; warrantyExpiry: string | null;
  lifeExpectancyYears?: number; replacementCost?: number; currentValue?: number;
  purchaseCost?: number; purchaseDate?: string; vendorId?: string;
  meterType?: string; meterUnit?: string; meterValue?: number;
  imageUrl?: string; documents?: string[]; customFields?: Record<string, unknown>;
  createdBy?: string; updatedBy?: string; createdAt: string; updatedAt: string;
}

export type SupplierStatus = 'active' | 'inactive' | 'suspended' | 'blacklisted';

export interface Supplier {
  id: string; tenantId: string; supplierCode: string; name: string; tradingName?: string;
  tin?: string; email?: string; phone?: string; address?: string; city?: string; state?: string;
  status: SupplierStatus; paymentTerms?: string; creditLimit?: number;
  leadTimeDays?: number; categories?: string[];
  bankAccountName?: string; bankAccountNumber?: string; bankName?: string; bankCode?: string;
  metadata?: Record<string, unknown>; isActive: boolean;
  createdBy?: string; updatedBy?: string; createdAt: string; updatedAt: string;
}

export interface SupplierPerformance {
  totalOrders: number; completedOrders: number; onTimeDelivery: number;
  onTimeRate: number; totalSpend: number;
}

export type PRStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'cancelled' | 'ordered';

export interface RequisitionItem {
  lineNumber: number; description: string; category?: string;
  quantity: number; unit: string; estimatedUnitPrice: number; estimatedTotal: number;
  notes?: string; inventoryItemId?: string; suggestedSupplierId?: string;
}

export interface Requisition {
  id: string; tenantId: string; prNumber: string; title: string; description?: string;
  status: PRStatus; priority?: string;
  siteId?: string; clientId?: string; assetId?: string; workOrderId?: string;
  requestedBy?: string; requestedDate?: string; requiredDate?: string;
  approvedBy?: string; approvedAt?: string; rejectionReason?: string;
  totalEstimated?: number; currency?: string;
  items: RequisitionItem[];
  createdBy?: string; updatedBy?: string; createdAt: string; updatedAt: string;
}

export type POStatus = 'draft' | 'pending_approval' | 'approved' | 'sent' | 'acknowledged' | 'partially_received' | 'fully_received' | 'cancelled';

export interface PurchaseOrderLine {
  lineNumber: number; description: string; itemCode?: string;
  quantity: number; unit: string; unitPrice: number; totalPrice: number;
  taxRate?: number; taxAmount?: number;
  receivedQuantity?: number; balanceQuantity?: number;
  inventoryItemId?: string; accountId?: string;
}

export interface PurchaseOrder {
  id: string; tenantId: string; poNumber: string; requisitionId?: string;
  supplierId: string; supplierName?: string;
  title: string; description?: string; status: POStatus;
  siteId?: string; clientId?: string;
  orderDate?: string; expectedDeliveryDate?: string;
  deliveryAddress?: string; paymentTerms?: string; shippingTerms?: string;
  subtotal: number; taxAmount?: number; shippingCost?: number; discountAmount?: number;
  totalAmount: number; currency?: string;
  approvedBy?: string; approvedAt?: string;
  lineItems: PurchaseOrderLine[];
  createdBy?: string; updatedBy?: string; createdAt: string; updatedAt: string;
}

export interface GoodsReceiptItem {
  lineNumber: number; purchaseOrderLineNumber: number;
  description: string; itemCode?: string;
  quantityOrdered: number; quantityReceived: number;
  quantityAccepted: number; quantityRejected: number;
  rejectionReason?: string; unit: string;
  inventoryItemId?: string; batchNumber?: string; expiryDate?: string;
}

export interface GoodsReceipt {
  id: string; tenantId: string; grnNumber: string;
  purchaseOrderId: string; poNumber?: string;
  supplierId: string; supplierName?: string; siteId?: string;
  receivedDate: string; status: string;
  receiptNote?: string; deliveryNoteRef?: string;
  receivedBy?: string; inspectedBy?: string;
  inspectionNotes?: string; inspectionPassed?: boolean;
  items: GoodsReceiptItem[];
  createdAt: string; updatedAt: string;
}

export interface ThreeWayMatchResult {
  matched: boolean; issues: string[]; po: PurchaseOrder; gr: GoodsReceipt;
}

export type InventoryCategory = 'consumable' | 'spare_part' | 'tool' | 'raw_material' | 'stock';

export interface InventoryItem {
  id: string; tenantId: string; itemCode: string; name: string; description?: string;
  category: InventoryCategory; siteId: string; unit: string;
  unitPrice?: number; weightedAverageCost?: number; lastPurchasePrice?: number;
  currentStock: number; reservedStock: number; availableStock: number;
  reorderPoint?: number; reorderQuantity?: number; maxStockLevel?: number; leadTimeDays?: number;
  isStockable?: boolean; expiryTracking?: boolean; batchTracking?: boolean;
  preferredSupplierId?: string; preferredSupplierName?: string;
  alternateSuppliers?: string[];
  metadata?: Record<string, unknown>; isActive: boolean;
  createdBy?: string; updatedBy?: string; createdAt: string; updatedAt: string;
}

export type ContractType = 'fixed_price' | 'lump_sum' | 'time_materials' | 'per_visit' | 'managed_service';
export type ContractStatus = 'draft' | 'pending_approval' | 'active' | 'suspended' | 'expired' | 'terminated';
export type RenewalType = 'auto_renew' | 'manual_renew' | 'month_to_month';
export type BillingFrequency = 'monthly' | 'quarterly' | 'semi_annual' | 'annual' | 'one_time';

export interface RateCardEntry {
  itemCode: string; description: string; unit: string; unitPrice: number;
  category: 'labor' | 'parts' | 'travel' | 'other';
  frequency: 'hourly' | 'daily' | 'per_visit' | 'monthly' | 'fixed';
}

export interface SLARule {
  priority: string; responseTimeMinutes: number; resolutionTimeMinutes: number;
  uptimePercent?: number; availabilityWindow?: string;
  businessHoursStart?: string; businessHoursEnd?: string;
  escalationAfterMinutes?: number; escalationContact?: string;
}

export interface Milestone {
  name: string; description?: string; dueDate: string; completionDate?: string;
  value?: number; status: 'pending' | 'completed' | 'overdue' | 'cancelled'; invoiceTrigger?: boolean;
}

export interface PenaltyRule {
  condition: string; threshold?: number;
  penaltyType: 'credit_percent' | 'credit_fixed' | 'penalty_fixed' | 'escalation';
  penaltyValue: number; maxApplications?: number; description?: string;
}

export interface Contract {
  id: string; tenantId: string; contractNumber: string; name: string; description?: string;
  contractType: ContractType; status: ContractStatus;
  clientId: string; clientName?: string;
  siteIds?: string[]; assetIds?: string[];
  startDate: string; endDate: string;
  renewalType?: RenewalType; noticePeriodDays?: number;
  billingFrequency?: BillingFrequency;
  contractValue: number; currency?: string;
  rateCard?: RateCardEntry[]; slaRules?: SLARule[]; milestones?: Milestone[]; penaltyRules?: PenaltyRule[];
  invoiceTrigger?: string; dayOfMonth?: number;
  approvedBy?: string; approvedAt?: string;
  terminationReason?: string;
  slaCreditsIssued?: number; slaPenaltiesIncurred?: number;
  metadata?: Record<string, unknown>;
  createdBy?: string; updatedBy?: string; createdAt: string; updatedAt: string;
}

export type NotificationEvent =
  | 'wo_assigned' | 'wo_completed' | 'wo_approved' | 'sla_breached' | 'pm_due'
  | 'invoice_generated' | 'payment_received' | 'approval_needed' | 'contract_expiring' | 'low_stock';
export type NotificationChannel = 'email' | 'sms' | 'push' | 'in_app';
export type NotificationStatus = 'pending' | 'sent' | 'failed' | 'read';

export interface Notification {
  id: string; tenantId: string; userId: string;
  event: NotificationEvent; channel: NotificationChannel;
  status: NotificationStatus;
  title: string; body?: string; data?: Record<string, unknown>;
  referenceType?: string; referenceId?: string;
  sentAt?: string; readAt?: string; errorMessage?: string; retryCount?: number;
  createdAt: string;
}

export interface Tenant {
  id: string; name: string; slug: string; tier?: 'starter' | 'professional' | 'enterprise';
  currency?: string; countryCode?: string; taxId?: string;
  firsCsid?: string; firsAppAccredited?: boolean;
  paystackPublicKey?: string; paystackSecretKey?: string;
  flutterwavePublicKey?: string; flutterwaveSecretKey?: string;
  monoApiKey?: string;
  settings?: Record<string, unknown>; isActive: boolean;
  createdAt: string; updatedAt: string;
}

export interface DashboardKpis {
  mttr: { value: number; unit: string; totalDowntimeMinutes: number; repairs: number };
  mtbf: { value: number; unit: string; failures: number; operatingDays: number };
  pmCompliance: { value: number; unit: string; completed: number; total: number };
  backlog: { total: number; byPriority: Record<string, number>; slaBreached: number };
  firstTimeFix: { value: number; unit: string; firstTime: number; reopened: number; total: number };
  costPerAsset: { costPerAsset: number; totalMaintenanceCost: number; activeAssets: number; totalWorkOrders: number; avgCostPerWO: number };
}

export interface DashboardResponse {
  period: { from: string; to: string };
  kpis: DashboardKpis;
  portfolio: { totalAssets: number; totalReplacementValue: number; siteCount: number; byCategory: { category: string; count: number }[] };
}

export interface TrendDataPoint {
  period: string; total: number; completed: number; cancelled: number; cost: number;
}

export interface PortfolioSummary {
  summary: {
    totalAssets: number; totalReplacementValue: number; siteCount: number; byCategory: { category: string; count: number }[];
  };
  alerts: {
    activeWorkOrders: number; overduePMTasks: number; unassignedWorkOrders: number;
  };
}

export interface PmSchedule {
  id: string; tenantId: string; title: string; description?: string;
  assetId: string; assetName?: string;
  siteId: string; clientId?: string;
  triggerType: 'calendar' | 'meter' | 'condition';
  frequency?: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'semi_annual' | 'annual' | 'custom';
  customIntervalDays?: number; meterThreshold?: number; meterType?: string;
  status: 'active' | 'inactive' | 'completed';
  lastDoneDate?: string; lastMeterReading?: number;
  nextDueDate?: string; nextDueMeter?: number;
  estimatedDurationMinutes?: number; assignedTeam?: string;
  autoGenerateWo?: boolean; generateWoDaysBefore?: number;
  slaHours?: number; totalWoGenerated?: number;
  createdBy?: string; updatedBy?: string; createdAt: string; updatedAt: string;
}

export type WorkRequestStatus =
  | 'draft' | 'submitted' | 'under_cp_review' | 'under_audit_review'
  | 'pending_approval' | 'approved' | 'rejected' | 'converted' | 'cancelled';

export type WorkRequestType =
  | 'corrective' | 'preventive' | 'installation' | 'inspection' | 'procurement';

export interface WorkRequest {
  id: string; tenantId: string; wrNumber: string;
  title: string; description: string;
  type: WorkRequestType;
  priority: WOPriority;
  status: WorkRequestStatus;
  requesterId: string; requesterName: string;
  requesterEmail?: string; requesterPhone?: string;
  cpReviewerId?: string; cpReviewedAt?: string; cpComment?: string;
  auditorId?: string; auditedAt?: string; auditComment?: string;
  siteId: string; clientId: string; contractId?: string; assetId?: string;
  estimatedAmount: number; approvedAmount: number;
  currency: string;
  currentApprovalLevel: number; totalApprovalLevels: number;
  convertedToId?: string; convertedToType?: string; convertedAt?: string;
  rejectedById?: string; rejectionReason?: string; rejectedAt?: string;
  submittedAt?: string; approvedAt?: string;
  attachments?: string[];
  createdBy: string; updatedBy?: string;
  createdAt: string; updatedAt: string;
}

export type ApprovalDocumentType =
  | 'work_request' | 'work_order' | 'purchase_order' | 'requisition' | 'contract';

export type ApprovalLevelName =
  | 'head_of_department' | 'managing_director' | 'finance_review' | 'contract_review';

export interface ApprovalRule {
  id: string; tenantId: string;
  name: string; description?: string;
  documentType: ApprovalDocumentType;
  amountMin: number; amountMax?: number;
  levelCount: number;
  levelName1: ApprovalLevelName;
  levelName2?: ApprovalLevelName;
  priority: number; isActive: boolean;
  createdBy: string;
  createdAt: string; updatedAt: string;
}

export type ApprovalRecordStatus = 'pending' | 'approved' | 'rejected' | 'skipped';

export interface ApprovalRecord {
  id: string; tenantId: string;
  documentType: ApprovalDocumentType; documentId: string;
  level: number; levelName: ApprovalLevelName;
  assignedApproverId?: string; assignedApproverName?: string;
  requiredRole?: string; amountThreshold: number;
  status: ApprovalRecordStatus;
  decidedById?: string; decidedByName?: string;
  comment?: string; decidedAt?: string; dueAt?: string;
  createdAt: string; updatedAt: string;
}

export type TimelineEntityType =
  | 'work_request' | 'work_order' | 'purchase_order' | 'requisition' | 'contract' | 'invoice' | 'asset';

export type TimelineAction =
  | 'created' | 'updated' | 'submitted' | 'review_started' | 'reviewed'
  | 'review_rejected' | 'approval_requested' | 'approval_level_assigned'
  | 'approved' | 'rejected' | 'converted' | 'assigned' | 'started'
  | 'completed' | 'cancelled' | 'closed' | 'comment_added' | 'status_changed'
  | 'attachment_added' | 'invoiced' | 'vendor_validated';

export interface DocumentTimelineEntry {
  id: string; tenantId: string;
  entityType: TimelineEntityType; entityId: string;
  action: TimelineAction;
  actorId?: string; actorName?: string; actorRole?: string;
  oldStatus?: string; newStatus?: string;
  comment?: string; metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface EligibleApprover {
  id: string; firstName: string; lastName: string; email: string;
  role: string; fullName: string;
}

export type InvoiceStatus = 'draft' | 'pending_validation' | 'validated' | 'invoiced' | 'paid' | 'overdue' | 'cancelled';
export type InvoiceJobStatus = 'queued' | 'processing' | 'success' | 'failed';

export interface Invoice {
  id: string; tenantId: string;
  invoiceNumber: string;
  workOrderId: string; workOrderNumber?: string;
  clientId: string; clientName?: string;
  siteId?: string; contractId?: string;
  status: InvoiceStatus;
  grossAmount: number; vatAmount: number; whtAmount: number; netAmount: number;
  totalCost: number; profitAmount: number; profitMargin: number;
  issueDate?: string; dueDate?: string;
  irn?: string; csid?: string; qrCode?: string;
  createdBy?: string; createdAt: string; updatedAt: string;
}

export interface InvoiceJobResult {
  jobId: string; message: string;
}

// ----- Financial Engine types (proxied via cmms-api /finance/*) -----

export type AccountType =
  | 'asset' | 'liability' | 'equity' | 'revenue' | 'expense'
  | 'contra_asset' | 'contra_liability';

export interface Account {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  description: string;
  account_type: AccountType;
  parent_id?: string | null;
  is_active: boolean;
  opening_balance: string;
  current_balance: string;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface AccountsListResponse {
  accounts: Account[];
}

export type JournalStatus = 'draft' | 'posted' | 'reversed' | 'void';

export interface JournalLineItem {
  id: string;
  journal_entry_id: string;
  account_id: string;
  debit_amount: string;
  credit_amount: string;
  description: string;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  tenant_id: string;
  transaction_id: string;
  reference: string;
  description: string;
  entry_date: string;
  post_date?: string | null;
  status: JournalStatus;
  source: string;
  created_by: string;
  line_items?: JournalLineItem[] | null;
  created_at: string;
  updated_at: string;
}

export interface JournalListResponse {
  entries: JournalEntry[];
  total: number;
}

export interface InvoiceTransmission {
  id: string;
  tenant_id: string;
  invoice_id: string;
  invoice_number: string;
  irn: string;
  csid: string;
  status: 'pending' | 'sent' | 'failed' | 'retrying' | 'cancelled';
  authority: string;
  attempt_count: number;
  max_attempts: number;
  last_response_code?: number;
  last_response_body?: string;
  last_error?: string;
  qr_code?: string;
  signature?: string;
  transmitted_at?: string | null;
  next_retry_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface TransmissionListResponse {
  transmissions: InvoiceTransmission[];
  total: number;
}

export interface InvoiceListItem {
  id: string;
  invoice_number: string;
  irn?: string;
  csid?: string;
  status: string;
  authority: string;
  transmitted_at?: string | null;
  qr_code?: string;
  signature?: string;
  attempt_count: number;
  last_error?: string;
  gross_amount?: string;
  vat_amount?: string;
  entry_date?: string;
  reference?: string;
  description?: string;
}

export interface InvoiceListResponse {
  invoices: InvoiceListItem[];
  total: number;
}

export type TaxType =
  | 'vat' | 'wht' | 'paye' | 'pension' | 'nsitf' | 'itf' | 'nhf'
  | 'development_levy' | 'cit';

export interface TaxRate {
  id: string;
  country_code: string;
  tax_type: TaxType;
  name: string;
  rate: string;
  description: string;
  category: string;
  effective_from: string;
  effective_to?: string | null;
  is_active: boolean;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface TaxRatesResponse { rates: TaxRate[]; }

export interface WHTMatrixRow {
  transaction_type: string;
  resident_individual: string;
  resident_corporate: string;
  non_resident: string;
}

export interface WHTMatrixResponse { matrix: WHTMatrixRow[]; }

export interface PAYEBracket {
  lower_bound: string;
  upper_bound: string;
  rate: string;
}

export interface PAYEBracketsResponse { brackets: PAYEBracket[]; }

export interface PAYEComputeResponse {
  gross_pay: string;
  paye_tax: string;
  net_pay: string;
}

export interface StatutoryDeductionsResponse {
  paye_tax: string;
  pension_ee: string;
  pension_er: string;
  nsitf: string;
  itf: string;
  nhf: string;
  dev_levy: string;
  total_ee: string;
  total_er: string;
  net_pay: string;
}

export interface TrialBalanceAccount {
  account_id: string;
  account_code: string;
  account_name: string;
  account_type: string;
  opening_balance: string;
  debit_total: string;
  credit_total: string;
  closing_balance: string;
}

export interface TrialBalanceReport {
  as_of_date: string;
  accounts: TrialBalanceAccount[];
  total_debit: string;
  total_credit: string;
}

export interface ReportLine {
  account_code: string;
  account_name: string;
  amount: string;
}

export interface ProfitLossReport {
  from_date: string;
  to_date: string;
  revenue: ReportLine[];
  total_revenue: string;
  cogs: ReportLine[];
  total_cogs: string;
  gross_profit: string;
  expenses: ReportLine[];
  total_expenses: string;
  net_profit: string;
}

export interface BalanceSheetReport {
  as_of_date: string;
  assets: ReportLine[];
  total_assets: string;
  liabilities: ReportLine[];
  total_liabilities: string;
  equity: ReportLine[];
  total_equity: string;
  total_liability_equity: string;
}
