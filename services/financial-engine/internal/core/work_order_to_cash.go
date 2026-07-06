package core

import (
	"context"
	"fmt"
	"os"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/db"
	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/google/uuid"
	"github.com/rs/zerolog"
	"github.com/shopspring/decimal"
)

type WorkOrderToCash struct {
	engine      *Engine
	taxCalc     *TaxCalculator
	countryCode string
	authority   TaxAuthorityClient
	transRepo   *db.TransmissionRepository
	logger      *zerolog.Logger
}

func NewWorkOrderToCash(engine *Engine, taxCalc *TaxCalculator, countryCode string, authority TaxAuthorityClient, transRepo *db.TransmissionRepository, logger *zerolog.Logger) *WorkOrderToCash {
	return &WorkOrderToCash{
		engine:      engine,
		taxCalc:     taxCalc,
		countryCode: countryCode,
		authority:   authority,
		transRepo:   transRepo,
		logger:      logger,
	}
}

type CostBreakdown struct {
	LaborCost     decimal.Decimal `json:"labor_cost"`
	PartsCost     decimal.Decimal `json:"parts_cost"`
	SubconCost    decimal.Decimal `json:"subcon_cost"`
	OtherCost     decimal.Decimal `json:"other_cost"`
	TotalCost     decimal.Decimal `json:"total_cost"`
}

type InvoiceRequest struct {
	TenantID       uuid.UUID
	ClientID       uuid.UUID
	SiteID         *uuid.UUID
	WorkOrderID    uuid.UUID
	ContractID     *uuid.UUID
	InvoiceNumber  string
	Description    string
	LineItems      []InvoiceLineItem
	CostBreakdown  CostBreakdown
	CreatedBy      uuid.UUID
	EntryDate      time.Time
}

type InvoiceLineItem struct {
	Description    string          `json:"description"`
	Quantity       decimal.Decimal `json:"quantity"`
	UnitPrice      decimal.Decimal `json:"unit_price"`
	TotalAmount    decimal.Decimal `json:"total_amount"`
	ServiceType    string          `json:"service_type"`
	AccountID      uuid.UUID       `json:"account_id"`
}

type InvoiceResult struct {
	InvoiceID           uuid.UUID
	InvoiceNumber       string
	GrossAmount         decimal.Decimal
	VATAmount           decimal.Decimal
	WHTAmount           decimal.Decimal
	NetAmount           decimal.Decimal
	TotalCost           decimal.Decimal
	ProfitAmount        decimal.Decimal
	ProfitMargin        decimal.Decimal
	JournalEntry        *models.JournalEntry
	COGSJournalEntry    *models.JournalEntry
	ReceivableEntry     *models.JournalEntry
	FIRSInvoice         *models.FIRSInvoiceRequest
	Transmission        *models.InvoiceTransmission
}

// ProcessInvoice generates the complete work-order-to-cash journal entries
// and transmits the invoice to the configured tax authority (FIRS partner or mock).
func (w *WorkOrderToCash) ProcessInvoice(ctx context.Context, req InvoiceRequest) (*InvoiceResult, error) {
	grossAmount := decimal.Zero
	for _, li := range req.LineItems {
		grossAmount = grossAmount.Add(li.TotalAmount)
	}

	// Compute VAT (7.5% standard)
	vatRate := NGNVATRates.Standard
	vatAmount, err := w.taxCalc.ComputeVAT(grossAmount, vatRate)
	if err != nil {
		return nil, fmt.Errorf("VAT computation failed: %w", err)
	}

	// Compute WHT (varies by service type)
	whtAmount := decimal.Zero
	if req.LineItems[0].ServiceType != "" {
		whtAmount, _, err = w.taxCalc.ComputeWHT(ctx, w.countryCode, req.LineItems[0].ServiceType, grossAmount, "resident_corporate", req.EntryDate)
		if err != nil {
			return nil, fmt.Errorf("WHT computation failed: %w", err)
		}
	}

	netAmount := grossAmount.Add(vatAmount).Sub(whtAmount)
	profitAmount := grossAmount.Sub(req.CostBreakdown.TotalCost)
	profitMargin := decimal.Zero
	if !grossAmount.IsZero() {
		profitMargin = profitAmount.Div(grossAmount).Mul(decimal.NewFromInt(100)).Round(2)
	}

	// Generate journal entries
	invoiceEntry, err := w.createRevenueEntry(ctx, req, grossAmount, vatAmount)
	if err != nil {
		return nil, fmt.Errorf("revenue entry failed: %w", err)
	}

	cogsEntry, err := w.createCOGSEntry(ctx, req)
	if err != nil {
		return nil, fmt.Errorf("COGS entry failed: %w", err)
	}

	receivableEntry, err := w.createReceivableEntry(ctx, req, netAmount, vatAmount, whtAmount)
	if err != nil {
		return nil, fmt.Errorf("receivable entry failed: %w", err)
	}

	// Prepare FIRS e-Invoice payload
	firsInvoice := &models.FIRSInvoiceRequest{
		InvoiceID:     invoiceEntry.ID,
		IRN:           generateIRN(req.TenantID, req.InvoiceNumber),
		CSID:          getEnvOrDefault("FIRS_CSID", ""),
		InvoiceNumber: req.InvoiceNumber,
		InvoiceDate:   req.EntryDate,
		SellerTIN:     getEnvOrDefault("FIRS_SELLER_TIN", ""),
		BuyerTIN:      getEnvOrDefault("FIRS_BUYER_TIN", ""),
		TotalAmount:   grossAmount,
		VATAmount:     vatAmount,
		WHTAmount:     whtAmount,
		NetAmount:     netAmount,
		LineItems:     toFIRSLineItems(req.LineItems),
	}

	// Transmit to tax authority
	authorityResp, transmission, authErr := w.transmitToAuthority(ctx, req, firsInvoice)
	if authErr != nil {
		w.logger.Warn().
			Err(authErr).
			Str("invoice_id", invoiceEntry.ID.String()).
			Str("invoice_number", req.InvoiceNumber).
			Msg("Tax authority transmission failed; invoice saved as pending")
		// Don't fail the invoice — keep it as a draft for retry
		// The transmission log records the failure for manual follow-up
	}

	if authorityResp != nil {
		firsInvoice.IRN = authorityResp.IRN
		firsInvoice.CSID = authorityResp.CSID
		firsInvoice.QRCode = authorityResp.QRCode
		firsInvoice.Signature = authorityResp.Signature
	}

	return &InvoiceResult{
		InvoiceID:        invoiceEntry.ID,
		InvoiceNumber:    req.InvoiceNumber,
		GrossAmount:      grossAmount,
		VATAmount:        vatAmount,
		WHTAmount:        whtAmount,
		NetAmount:        netAmount,
		TotalCost:        req.CostBreakdown.TotalCost,
		ProfitAmount:     profitAmount,
		ProfitMargin:     profitMargin,
		JournalEntry:     invoiceEntry,
		COGSJournalEntry: cogsEntry,
		ReceivableEntry:  receivableEntry,
		FIRSInvoice:      firsInvoice,
		Transmission:     transmission,
	}, nil
}

// transmitToAuthority sends the FIRS e-invoice payload to the configured tax authority
// and persists the transmission record. Returns the response, persisted transmission,
// and any error.
func (w *WorkOrderToCash) transmitToAuthority(ctx context.Context, req InvoiceRequest, firsInvoice *models.FIRSInvoiceRequest) (*models.FIRSResponse, *models.InvoiceTransmission, error) {
	if w.authority == nil {
		return nil, nil, fmt.Errorf("no tax authority client configured")
	}
	if w.transRepo == nil {
		return nil, nil, fmt.Errorf("no transmission repository configured")
	}

	resp, err := w.authority.SendInvoice(ctx, firsInvoice)
	now := time.Now().UTC()

	trans := &models.InvoiceTransmission{
		ID:               uuid.New(),
		TenantID:         req.TenantID,
		InvoiceID:        firsInvoice.InvoiceID,
		InvoiceNumber:    req.InvoiceNumber,
		IRN:              firsInvoice.IRN,
		CSID:             firsInvoice.CSID,
		Authority:        w.authority.Authority(),
		AttemptCount:     1,
		MaxAttempts:      3,
		CreatedAt:        now,
		UpdatedAt:        now,
	}

	if err != nil {
		trans.Status = models.TransmissionStatusFailed
		trans.LastError = err.Error()
		trans.LastResponseCode = 0
		next := now.Add(5 * time.Minute)
		trans.NextRetryAt = &next
		if persistErr := w.transRepo.Create(ctx, trans); persistErr != nil {
			w.logger.Error().Err(persistErr).Msg("Failed to persist failed transmission")
		}
		return nil, trans, err
	}

	trans.Status = models.TransmissionStatusSent
	trans.QRCode = resp.QRCode
	trans.Signature = resp.Signature
	trans.LastResponseCode = resp.ResponseCode
	trans.LastResponseBody = resp.ResponseBody
	trans.TransmittedAt = &now
	trans.IRN = resp.IRN
	trans.CSID = resp.CSID

	if persistErr := w.transRepo.Create(ctx, trans); persistErr != nil {
		w.logger.Error().Err(persistErr).Msg("Failed to persist successful transmission")
	}
	return resp, trans, nil
}

// toFIRSLineItems converts InvoiceLineItems to FIRSLineItems
func toFIRSLineItems(items []InvoiceLineItem) []models.FIRSLineItem {
	result := make([]models.FIRSLineItem, len(items))
	for i, li := range items {
		result[i] = models.FIRSLineItem{
			Description: li.Description,
			Quantity:    li.Quantity,
			UnitPrice:   li.UnitPrice,
			TaxRate:     decimal.NewFromFloat(0.075), // VAT rate
			TaxAmount:   li.TotalAmount.Mul(decimal.NewFromFloat(0.075)),
			TotalAmount: li.TotalAmount,
		}
	}
	return result
}

// getEnvOrDefault is a small helper for env var lookup with default fallback.
func getEnvOrDefault(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

// createRevenueEntry: Dr AR (or Cash), Cr Revenue, Cr VAT Output
func (w *WorkOrderToCash) createRevenueEntry(ctx context.Context, req InvoiceRequest, grossAmount decimal.Decimal, vatAmount decimal.Decimal) (*models.JournalEntry, error) {
	totalAmount := grossAmount.Add(vatAmount)

	// Account codes (would be configurable by tenant)
	revenueAccount, err := w.engine.accounts.GetByCode(ctx, req.TenantID, "40000")
	if err != nil {
		return nil, err
	}
	vatOutputAccount, err := w.engine.accounts.GetByCode(ctx, req.TenantID, "22010")
	if err != nil {
		return nil, err
	}
	arAccount, err := w.engine.accounts.GetByCode(ctx, req.TenantID, "12000")
	if err != nil {
		return nil, err
	}

	dims := &models.JournalDimensions{
		ClientID: &req.ClientID,
		SiteID:   req.SiteID,
	}

	reqEntry := models.CreateJournalEntryRequest{
		TenantID:    req.TenantID,
		Reference:   fmt.Sprintf("INV-%s", req.InvoiceNumber),
		Description: fmt.Sprintf("Invoice %s: %s", req.InvoiceNumber, req.Description),
		EntryDate:   req.EntryDate,
		Source:      "work_order_invoice",
		CreatedBy:   req.CreatedBy,
		Dimensions:  dims,
		LineItems: []models.CreateLineItem{
			{
				AccountID:   arAccount.ID,
				DebitAmount: totalAmount,
				Description: fmt.Sprintf("AR from invoice %s", req.InvoiceNumber),
				Dimensions:  dims,
			},
			{
				AccountID:    revenueAccount.ID,
				CreditAmount: grossAmount,
				Description:  fmt.Sprintf("Revenue from invoice %s", req.InvoiceNumber),
				Dimensions:   dims,
			},
			{
				AccountID:    vatOutputAccount.ID,
				CreditAmount: vatAmount,
				Description:  fmt.Sprintf("VAT Output on invoice %s", req.InvoiceNumber),
				Dimensions:   dims,
			},
		},
	}

	return w.engine.PostJournalEntry(ctx, reqEntry)
}

// createCOGSEntry: Dr COGS, Cr Inventory (or accrued labor)
func (w *WorkOrderToCash) createCOGSEntry(ctx context.Context, req InvoiceRequest) (*models.JournalEntry, error) {
	if req.CostBreakdown.TotalCost.IsZero() {
		return nil, nil // no COGS for zero-cost WOs
	}

	cogsAccount, err := w.engine.accounts.GetByCode(ctx, req.TenantID, "50000")
	if err != nil {
		return nil, err
	}
	inventoryAccount, err := w.engine.accounts.GetByCode(ctx, req.TenantID, "13000")
	if err != nil {
		return nil, err
	}

	dims := &models.JournalDimensions{
		ClientID: &req.ClientID,
		SiteID:   req.SiteID,
	}

	reqEntry := models.CreateJournalEntryRequest{
		TenantID:    req.TenantID,
		Reference:   fmt.Sprintf("COGS-%s", req.InvoiceNumber),
		Description: fmt.Sprintf("Cost of goods sold for WO %s", req.WorkOrderID),
		EntryDate:   req.EntryDate,
		Source:      "work_order_cogs",
		CreatedBy:   req.CreatedBy,
		Dimensions:  dims,
		LineItems: []models.CreateLineItem{
			{
				AccountID:   cogsAccount.ID,
				DebitAmount: req.CostBreakdown.TotalCost,
				Description: fmt.Sprintf("COGS for invoice %s", req.InvoiceNumber),
				Dimensions:  dims,
			},
			{
				AccountID:    inventoryAccount.ID,
				CreditAmount: req.CostBreakdown.TotalCost,
				Description:  fmt.Sprintf("Inventory reduction for invoice %s", req.InvoiceNumber),
				Dimensions:   dims,
			},
		},
	}

	return w.engine.PostJournalEntry(ctx, reqEntry)
}

// createReceivableEntry records the expected net receivable
func (w *WorkOrderToCash) createReceivableEntry(ctx context.Context, req InvoiceRequest, netAmount, vatAmount, whtAmount decimal.Decimal) (*models.JournalEntry, error) {
	if whtAmount.IsZero() {
		return nil, nil
	}

	whtReceivableAccount, err := w.engine.accounts.GetByCode(ctx, req.TenantID, "12010") // WHT receivable
	if err != nil {
		return nil, err
	}

	dims := &models.JournalDimensions{
		ClientID: &req.ClientID,
		SiteID:   req.SiteID,
	}

	reqEntry := models.CreateJournalEntryRequest{
		TenantID:    req.TenantID,
		Reference:   fmt.Sprintf("WHT-REC-%s", req.InvoiceNumber),
		Description: fmt.Sprintf("WHT receivable on invoice %s", req.InvoiceNumber),
		EntryDate:   req.EntryDate,
		Source:      "work_order_wht",
		CreatedBy:   req.CreatedBy,
		Dimensions:  dims,
		LineItems: []models.CreateLineItem{
			{
				AccountID:   whtReceivableAccount.ID,
				DebitAmount: whtAmount,
				Description: fmt.Sprintf("WHT deductible at source on invoice %s", req.InvoiceNumber),
				Dimensions:  dims,
			},
			{
				AccountID:    whtReceivableAccount.ID, // contra to AR
				CreditAmount: whtAmount,
				Description:  fmt.Sprintf("WHT credit note for invoice %s", req.InvoiceNumber),
				Dimensions:   dims,
			},
		},
	}

	return w.engine.PostJournalEntry(ctx, reqEntry)
}

// generateIRN creates an Invoice Reference Number per FIRS format
func generateIRN(tenantID uuid.UUID, invoiceNumber string) string {
	hash := uuid.NewSHA1(uuid.NameSpaceOID, []byte(fmt.Sprintf("%s-%s", tenantID.String(), invoiceNumber)))
	return hash.String()
}
