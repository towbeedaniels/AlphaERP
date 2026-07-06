package api

import (
	"fmt"
	"net/http"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/core"
	"github.com/alpha-mead/alphaerp/financial-engine/internal/db"
	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/rs/zerolog"
	"github.com/shopspring/decimal"
)

type Handlers struct {
	engine       *core.Engine
	tax          *core.TaxCalculator
	wo2c         *core.WorkOrderToCash
	payment      *core.PaymentEngine
	recon        *core.ReconciliationEngine
	reporting    *core.ReportingEngine
	mono         *core.MonoClient
	transRepo    *db.TransmissionRepository
	authority    core.TaxAuthorityClient
	logger       *zerolog.Logger
}

func NewHandlers(
	engine *core.Engine,
	tax *core.TaxCalculator,
	wo2c *core.WorkOrderToCash,
	payment *core.PaymentEngine,
	recon *core.ReconciliationEngine,
	reporting *core.ReportingEngine,
	mono *core.MonoClient,
	transRepo *db.TransmissionRepository,
	authority core.TaxAuthorityClient,
	logger *zerolog.Logger,
) *Handlers {
	return &Handlers{
		engine:    engine,
		tax:       tax,
		wo2c:      wo2c,
		payment:   payment,
		recon:     recon,
		reporting: reporting,
		mono:      mono,
		transRepo: transRepo,
		authority: authority,
		logger:    logger,
	}
}

func (h *Handlers) Health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "healthy", "service": "financial-engine"})
}

func (h *Handlers) CreateAccount(c *gin.Context) {
	var req models.CreateAccountRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	req.TenantID = uuid.MustParse(c.GetHeader("X-Tenant-ID"))

	account := &models.Account{
		ID:          uuid.New(),
		TenantID:    req.TenantID,
		Code:        req.Code,
		Name:        req.Name,
		Description: req.Description,
		AccountType: req.AccountType,
		ParentID:    req.ParentID,
		IsActive:    true,
		Currency:    req.Currency,
		CreatedAt:   time.Now().UTC(),
		UpdatedAt:   time.Now().UTC(),
	}

	c.JSON(http.StatusCreated, account)
}

func (h *Handlers) ListAccounts(c *gin.Context) {
	tenantID, err := uuid.Parse(c.GetHeader("X-Tenant-ID"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid tenant ID"})
		return
	}

	accounts, err := h.engine.ListAccounts(c.Request.Context(), tenantID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"accounts": accounts})
}

func (h *Handlers) GetAccount(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid account ID"})
		return
	}

	account, err := h.engine.GetAccount(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, account)
}

func (h *Handlers) CreateJournalEntry(c *gin.Context) {
	var req models.CreateJournalEntryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	req.TenantID = uuid.MustParse(c.GetHeader("X-Tenant-ID"))

	entry, err := h.engine.PostJournalEntry(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, entry)
}

func (h *Handlers) ListJournalEntries(c *gin.Context) {
	tenantID, err := uuid.Parse(c.GetHeader("X-Tenant-ID"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid tenant ID"})
		return
	}

	opts := models.JournalListOpts{
		Source: c.Query("source"),
		Status: models.JournalStatus(c.Query("status")),
	}

	if fromStr := c.Query("from"); fromStr != "" {
		if parsed, err := time.Parse("2006-01-02", fromStr); err == nil {
			opts.FromDate = &parsed
		}
	}
	if toStr := c.Query("to"); toStr != "" {
		if parsed, err := time.Parse("2006-01-02", toStr); err == nil {
			opts.ToDate = &parsed
		}
	}
	if limitStr := c.Query("limit"); limitStr != "" {
		var limit int
		if _, err := fmt.Sscanf(limitStr, "%d", &limit); err == nil {
			opts.Limit = limit
		}
	}
	if offsetStr := c.Query("offset"); offsetStr != "" {
		var offset int
		if _, err := fmt.Sscanf(offsetStr, "%d", &offset); err == nil {
			opts.Offset = offset
		}
	}

	entries, err := h.engine.Journals().List(c.Request.Context(), tenantID, opts)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	if entries == nil {
		entries = []*models.JournalEntry{}
	}
	c.JSON(http.StatusOK, gin.H{"entries": entries, "total": len(entries)})
}

func (h *Handlers) GetJournalEntry(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid entry ID"})
		return
	}

	entry, err := h.engine.Journals().GetByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, entry)
}

func (h *Handlers) ReverseJournalEntry(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid entry ID"})
		return
	}

	var req struct {
		Reason     string    `json:"reason"`
		ReversedBy uuid.UUID `json:"reversed_by"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	reversal, err := h.engine.ReverseJournalEntry(c.Request.Context(), id, req.Reason, req.ReversedBy)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, reversal)
}

func (h *Handlers) ProcessInvoice(c *gin.Context) {
	var req struct {
		ClientID    uuid.UUID              `json:"client_id"`
		SiteID      *uuid.UUID             `json:"site_id"`
		WorkOrderID uuid.UUID              `json:"work_order_id"`
		ContractID  *uuid.UUID             `json:"contract_id"`
		Description string                 `json:"description"`
		LineItems   []core.InvoiceLineItem `json:"line_items"`
		Costs       core.CostBreakdown     `json:"costs"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tenancyID := uuid.MustParse(c.GetHeader("X-Tenant-ID"))
	invoiceReq := core.InvoiceRequest{
		TenantID:      tenancyID,
		ClientID:      req.ClientID,
		SiteID:        req.SiteID,
		WorkOrderID:   req.WorkOrderID,
		ContractID:    req.ContractID,
		InvoiceNumber: "INV-" + time.Now().Format("20060102-") + uuid.New().String()[:8],
		Description:   req.Description,
		LineItems:     req.LineItems,
		CostBreakdown: req.Costs,
		CreatedBy:     tenancyID,
		EntryDate:     time.Now().UTC(),
	}

	result, err := h.wo2c.ProcessInvoice(c.Request.Context(), invoiceReq)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, result)
}

func (h *Handlers) GetTaxRates(c *gin.Context) {
	countryCode := c.DefaultQuery("country_code", "NG")
	taxTypeStr := c.Query("tax_type")

	var taxType models.TaxType
	if taxTypeStr != "" {
		taxType = models.TaxType(taxTypeStr)
	}

	rates, err := h.engine.ListTaxRates(c.Request.Context(), countryCode, taxType)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"rates": rates})
}

func (h *Handlers) GetWHTMatrix(c *gin.Context) {
	countryCode := c.DefaultQuery("country_code", "NG")

	matrix, err := h.engine.GetWHTMatrix(c.Request.Context(), countryCode)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"matrix": matrix})
}

func (h *Handlers) GetPAYEBrackets(c *gin.Context) {
	countryCode := c.DefaultQuery("country_code", "NG")
	asOf := time.Now()

	if dateStr := c.Query("as_of"); dateStr != "" {
		if parsed, err := time.Parse("2006-01-02", dateStr); err == nil {
			asOf = parsed
		}
	}

	brackets, err := h.engine.GetPAYEBrackets(c.Request.Context(), countryCode, asOf)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"brackets": brackets})
}

func (h *Handlers) ComputePAYE(c *gin.Context) {
	var req struct {
		GrossPay decimal.Decimal `json:"gross_pay"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tax, net, err := h.tax.ComputePAYE(c.Request.Context(), "NG", req.GrossPay, time.Now())
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"gross_pay": req.GrossPay, "paye_tax": tax, "net_pay": net})
}

func (h *Handlers) ComputeStatutoryDeductions(c *gin.Context) {
	var req struct {
		GrossPay decimal.Decimal `json:"gross_pay"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result, err := h.tax.ComputeStatutoryDeductions(c.Request.Context(), "NG", req.GrossPay, time.Now())
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}

// Payment handlers

func (h *Handlers) ChargePayment(c *gin.Context) {
	var req core.PaymentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	req.TenantID = uuid.MustParse(c.GetHeader("X-Tenant-ID"))

	resp, err := h.payment.Charge(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, resp)
}

func (h *Handlers) VerifyPayment(c *gin.Context) {
	gateway := core.PaymentGateway(c.Param("gateway"))
	reference := c.Param("reference")

	resp, err := h.payment.Verify(c.Request.Context(), gateway, reference)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}

func (h *Handlers) PaymentWebhook(c *gin.Context) {
	gateway := core.PaymentGateway(c.Param("gateway"))
	payload, err := c.GetRawData()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "failed to read payload"})
		return
	}

	headers := make(map[string]string)
	for k, v := range c.Request.Header {
		if len(v) > 0 {
			headers[k] = v[0]
		}
	}

	resp, err := h.payment.HandleWebhook(c.Request.Context(), gateway, payload, headers)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}

func (h *Handlers) RefundPayment(c *gin.Context) {
	var req struct {
		Gateway   core.PaymentGateway `json:"gateway"`
		Reference string              `json:"reference"`
		Amount    decimal.Decimal     `json:"amount"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	resp, err := h.payment.Refund(c.Request.Context(), req.Gateway, req.Reference, req.Amount)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}

// Reconciliation handlers

func (h *Handlers) RunReconciliation(c *gin.Context) {
	var req struct {
		BankTransactions []core.BankTransaction `json:"bank_transactions"`
		LedgerEntries    []core.LedgerEntry     `json:"ledger_entries"`
		DateTolerance    int                    `json:"date_tolerance_days"`
		AmountTolerance  decimal.Decimal        `json:"amount_tolerance"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	matches, unmatchedBank, unmatchedLedger, err := h.recon.ThreePassReconciliation(
		c.Request.Context(), req.BankTransactions, req.LedgerEntries,
		req.DateTolerance, req.AmountTolerance,
	)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"matches":             matches,
		"unmatched_bank":      unmatchedBank,
		"unmatched_ledger":    unmatchedLedger,
		"total_matched":       len(matches),
		"total_unmatched":     len(unmatchedBank),
	})
}

func (h *Handlers) GetUnmatchedTransactions(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "not implemented"})
}

// Mono handlers

func (h *Handlers) MonoAccountIdentity(c *gin.Context) {
	accountID := c.Param("id")
	identity, err := h.mono.GetAccountIdentity(c.Request.Context(), accountID)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, identity)
}

func (h *Handlers) MonoAccountStatement(c *gin.Context) {
	accountID := c.Param("id")
	var req struct {
		From string `form:"from"`
		To   string `form:"to"`
	}
	if err := c.ShouldBindQuery(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	from, _ := time.Parse("2006-01-02", req.From)
	to, _ := time.Parse("2006-01-02", req.To)
	if from.IsZero() {
		from = time.Now().AddDate(0, -1, 0)
	}
	if to.IsZero() {
		to = time.Now()
	}

	txns, err := h.mono.GetStatement(c.Request.Context(), accountID, from, to)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"transactions": txns, "count": len(txns)})
}

func (h *Handlers) MonoDisburse(c *gin.Context) {
	var req core.MonoDisbursementRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	req.Reference = fmt.Sprintf("DISP-%s-%s", time.Now().Format("20060102"), uuid.New().String()[:12])

	resp, err := h.mono.DisburseNIBBS(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}

// Reporting handlers

func (h *Handlers) TrialBalance(c *gin.Context) {
	tenantID := uuid.MustParse(c.GetHeader("X-Tenant-ID"))
	asOf := time.Now()

	if dateStr := c.Query("as_of"); dateStr != "" {
		if parsed, err := time.Parse("2006-01-02", dateStr); err == nil {
			asOf = parsed
		}
	}

	report, err := h.reporting.TrialBalance(c.Request.Context(), tenantID, asOf)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, report)
}

func (h *Handlers) ProfitLoss(c *gin.Context) {
	tenantID := uuid.MustParse(c.GetHeader("X-Tenant-ID"))
	to := time.Now()
	from := to.AddDate(0, -1, 0)

	if fromStr := c.Query("from"); fromStr != "" {
		if parsed, err := time.Parse("2006-01-02", fromStr); err == nil {
			from = parsed
		}
	}
	if toStr := c.Query("to"); toStr != "" {
		if parsed, err := time.Parse("2006-01-02", toStr); err == nil {
			to = parsed
		}
	}

	report, err := h.reporting.ProfitLoss(c.Request.Context(), tenantID, from, to)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, report)
}

func (h *Handlers) BalanceSheet(c *gin.Context) {
	tenantID := uuid.MustParse(c.GetHeader("X-Tenant-ID"))
	asOf := time.Now()

	if dateStr := c.Query("as_of"); dateStr != "" {
		if parsed, err := time.Parse("2006-01-02", dateStr); err == nil {
			asOf = parsed
		}
	}

	report, err := h.reporting.BalanceSheet(c.Request.Context(), tenantID, asOf)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, report)
}

// Invoices list - returns recent invoices from transmissions
func (h *Handlers) ListInvoices(c *gin.Context) {
	tenantID, err := uuid.Parse(c.GetHeader("X-Tenant-ID"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid tenant ID"})
		return
	}

	opts := db.TransmissionListOpts{
		TenantID:  tenantID,
		Authority: c.Query("authority"),
		Status:    models.TransmissionStatus(c.Query("status")),
	}
	if limitStr := c.Query("limit"); limitStr != "" {
		var limit int
		fmt.Sscanf(limitStr, "%d", &limit)
		opts.Limit = limit
	} else {
		opts.Limit = 100
	}
	if offsetStr := c.Query("offset"); offsetStr != "" {
		var offset int
		fmt.Sscanf(offsetStr, "%d", &offset)
		opts.Offset = offset
	}
	if fromStr := c.Query("from"); fromStr != "" {
		if parsed, err := time.Parse("2006-01-02", fromStr); err == nil {
			opts.FromDate = &parsed
		}
	}
	if toStr := c.Query("to"); toStr != "" {
		if parsed, err := time.Parse("2006-01-02", toStr); err == nil {
			opts.ToDate = &parsed
		}
	}

	transmissions, err := h.transRepo.List(c.Request.Context(), opts)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	invoices := make([]gin.H, 0, len(transmissions))
	for _, t := range transmissions {
		// Find the revenue journal entry for this invoice
		entries, _ := h.engine.Journals().List(c.Request.Context(), tenantID, models.JournalListOpts{
			Source: "work_order_invoice",
			Limit:  100,
		})
		var je *models.JournalEntry
		for _, e := range entries {
			if e.Reference == "INV-"+t.InvoiceNumber {
				je = e
				break
			}
		}

		inv := gin.H{
			"id":              t.InvoiceID,
			"invoice_number":  t.InvoiceNumber,
			"irn":             t.IRN,
			"csid":            t.CSID,
			"status":          t.Status,
			"authority":       t.Authority,
			"transmitted_at":  t.TransmittedAt,
			"qr_code":         t.QRCode,
			"signature":       t.Signature,
			"attempt_count":   t.AttemptCount,
			"last_error":      t.LastError,
		}
		if je != nil {
			var totalDebit, totalCredit decimal.Decimal
			for _, li := range je.LineItems {
				totalDebit = totalDebit.Add(li.DebitAmount)
				totalCredit = totalCredit.Add(li.CreditAmount)
			}
			inv["gross_amount"] = totalDebit
			inv["vat_amount"] = totalDebit.Sub(totalCredit)
			inv["entry_date"] = je.EntryDate
			inv["reference"] = je.Reference
			inv["description"] = je.Description
		}
		invoices = append(invoices, inv)
	}

	c.JSON(http.StatusOK, gin.H{"invoices": invoices, "total": len(invoices)})
}

func (h *Handlers) GetInvoice(c *gin.Context) {
	invoiceID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid invoice ID"})
		return
	}

	t, err := h.transRepo.GetByInvoiceID(c.Request.Context(), invoiceID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "invoice/transmission not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"id":              t.InvoiceID,
		"invoice_number":  t.InvoiceNumber,
		"irn":             t.IRN,
		"csid":            t.CSID,
		"status":          t.Status,
		"authority":       t.Authority,
		"transmitted_at":  t.TransmittedAt,
		"qr_code":         t.QRCode,
		"signature":       t.Signature,
		"attempt_count":   t.AttemptCount,
		"max_attempts":    t.MaxAttempts,
		"last_response_code": t.LastResponseCode,
		"last_response_body": t.LastResponseBody,
		"last_error":      t.LastError,
	})
}

// Transmission handlers

func (h *Handlers) ListTransmissions(c *gin.Context) {
	tenantID, err := uuid.Parse(c.GetHeader("X-Tenant-ID"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid tenant ID"})
		return
	}

	opts := db.TransmissionListOpts{
		TenantID:  tenantID,
		Authority: c.Query("authority"),
		Status:    models.TransmissionStatus(c.Query("status")),
	}
	if limitStr := c.Query("limit"); limitStr != "" {
		var limit int
		fmt.Sscanf(limitStr, "%d", &limit)
		opts.Limit = limit
	} else {
		opts.Limit = 100
	}
	if offsetStr := c.Query("offset"); offsetStr != "" {
		var offset int
		fmt.Sscanf(offsetStr, "%d", &offset)
		opts.Offset = offset
	}
	if fromStr := c.Query("from"); fromStr != "" {
		if parsed, err := time.Parse("2006-01-02", fromStr); err == nil {
			opts.FromDate = &parsed
		}
	}
	if toStr := c.Query("to"); toStr != "" {
		if parsed, err := time.Parse("2006-01-02", toStr); err == nil {
			opts.ToDate = &parsed
		}
	}

	transmissions, err := h.transRepo.List(c.Request.Context(), opts)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if transmissions == nil {
		transmissions = []*models.InvoiceTransmission{}
	}
	c.JSON(http.StatusOK, gin.H{"transmissions": transmissions, "total": len(transmissions)})
}

func (h *Handlers) GetTransmission(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid transmission ID"})
		return
	}

	t, err := h.transRepo.GetByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, t)
}

func (h *Handlers) GetTransmissionByInvoice(c *gin.Context) {
	invoiceID, err := uuid.Parse(c.Param("invoiceId"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid invoice ID"})
		return
	}

	t, err := h.transRepo.GetByInvoiceID(c.Request.Context(), invoiceID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "transmission not found for invoice"})
		return
	}
	c.JSON(http.StatusOK, t)
}

func (h *Handlers) RetryTransmission(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid transmission ID"})
		return
	}

	trans, err := h.transRepo.GetByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	if trans.Status == models.TransmissionStatusSent {
		c.JSON(http.StatusBadRequest, gin.H{"error": "transmission already sent successfully"})
		return
	}
	if trans.AttemptCount >= trans.MaxAttempts {
		c.JSON(http.StatusBadRequest, gin.H{"error": "max retries exceeded"})
		return
	}

	// Re-build FIRS payload from transmission
	firsReq := &models.FIRSInvoiceRequest{
		InvoiceID:     trans.InvoiceID,
		IRN:           trans.IRN,
		CSID:          trans.CSID,
		InvoiceNumber: trans.InvoiceNumber,
		InvoiceDate:   time.Now().UTC(),
	}

	resp, err := h.authority.SendInvoice(c.Request.Context(), firsReq)
	now := time.Now().UTC()

	trans.AttemptCount++
	trans.UpdatedAt = now

	if err != nil {
		trans.Status = models.TransmissionStatusFailed
		trans.LastError = err.Error()
		next := now.Add(5 * time.Minute)
		trans.NextRetryAt = &next
		_ = h.transRepo.Create(c.Request.Context(), trans)
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error(), "transmission": trans})
		return
	}

	trans.Status = models.TransmissionStatusSent
	trans.IRN = resp.IRN
	trans.CSID = resp.CSID
	trans.QRCode = resp.QRCode
	trans.Signature = resp.Signature
	trans.LastResponseCode = resp.ResponseCode
	trans.LastResponseBody = resp.ResponseBody
	trans.TransmittedAt = &now
	trans.LastError = ""
	trans.NextRetryAt = nil
	_ = h.transRepo.Create(c.Request.Context(), trans)

	c.JSON(http.StatusOK, gin.H{
		"transmission": trans,
		"response":     resp,
	})
}
