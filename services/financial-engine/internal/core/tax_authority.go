package core

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"sync"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/google/uuid"
	"github.com/rs/zerolog"
)

// TaxAuthorityClient is the interface for sending invoices to a tax authority
// (e.g. FIRS via a partner API, or a mock for development/testing).
type TaxAuthorityClient interface {
	// SendInvoice transmits an invoice to the tax authority. Returns the response
	// (with assigned IRN, QR code, signature) or an error.
	SendInvoice(ctx context.Context, req *models.FIRSInvoiceRequest) (*models.FIRSResponse, error)

	// VerifyIRN checks if an IRN is valid/registered with the authority.
	VerifyIRN(ctx context.Context, irn string) (*models.FIRSResponse, error)

	// CancelInvoice cancels a previously transmitted invoice.
	CancelInvoice(ctx context.Context, irn string, reason string) error

	// Authority returns the name of this tax authority ("firs", "mock", "partner-x", etc.).
	Authority() string
}

// ----------------------------------------------------------------------------
// Mock implementation for development and tests
// ----------------------------------------------------------------------------

// MockTaxAuthority is a development-friendly implementation that:
//   - Generates deterministic but realistic-looking IRNs (SHA-256 based, 32 chars)
//   - Creates base64-encoded QR-code placeholders
//   - Stores all transmissions in memory for verification
//   - Always returns success (no network calls)
//   - Logs every call for debugging
//
// In production, replace this with a real FIRS partner client (TaxPro-Max direct,
// SI portal, or a licensed partner like Softcom/EscapeTech/RegaBIT).
type MockTaxAuthority struct {
	mu       sync.RWMutex
	registry map[string]*models.FIRSResponse // keyed by IRN
	logger   *zerolog.Logger
}

func NewMockTaxAuthority(logger *zerolog.Logger) *MockTaxAuthority {
	return &MockTaxAuthority{
		registry: make(map[string]*models.FIRSResponse),
		logger:   logger,
	}
}

func (m *MockTaxAuthority) Authority() string {
	return "mock-firs"
}

// GenerateMockIRN creates a deterministic IRN from invoice number + tenant + date.
// Format: 32-char hex (128-bit) hash, FIRS-compliant alphanumeric.
func GenerateMockIRN(tenantID uuid.UUID, invoiceNumber string, invoiceDate time.Time) string {
	seed := fmt.Sprintf("%s|%s|%s", tenantID.String(), invoiceNumber, invoiceDate.Format("2006-01-02"))
	h := sha256.Sum256([]byte(seed))
	return hex.EncodeToString(h[:])[:32]
}

// GenerateMockQRCode creates a base64-encoded QR code placeholder.
// In production this would be a real PNG of the FIRS-mandated QR payload.
func GenerateMockQRCode(invoiceNumber, irn string) string {
	payload := fmt.Sprintf("FIRS|%s|%s", invoiceNumber, irn)
	return base64.StdEncoding.EncodeToString([]byte(payload))
}

// GenerateMockSignature creates a base64-encoded signature placeholder.
func GenerateMockSignature(irn string) string {
	h := sha256.Sum256([]byte(irn + "-signature-key"))
	return base64.StdEncoding.EncodeToString(h[:])
}

func (m *MockTaxAuthority) SendInvoice(ctx context.Context, req *models.FIRSInvoiceRequest) (*models.FIRSResponse, error) {
	// Use the existing IRN if provided, else generate a deterministic one
	irn := req.IRN
	if irn == "" {
		irn = GenerateMockIRN(req.InvoiceID, req.InvoiceNumber, req.InvoiceDate)
	}

	csid := req.CSID
	if csid == "" {
		csid = fmt.Sprintf("MOCK-CSID-%s", req.InvoiceID.String()[:8])
	}

	qrCode := GenerateMockQRCode(req.InvoiceNumber, irn)
	signature := GenerateMockSignature(irn)

	resp := &models.FIRSResponse{
		Status:        "success",
		IRN:           irn,
		CSID:          csid,
		InvoiceNumber: req.InvoiceNumber,
		QRCode:        qrCode,
		Signature:     signature,
		ResponseCode:  200,
		ResponseBody:  fmt.Sprintf(`{"status":"success","irn":"%s","csid":"%s"}`, irn, csid),
		TransmittedAt: time.Now().UTC(),
	}

	m.mu.Lock()
	m.registry[irn] = resp
	m.mu.Unlock()

	m.logger.Info().
		Str("authority", "mock-firs").
		Str("invoice_id", req.InvoiceID.String()).
		Str("invoice_number", req.InvoiceNumber).
		Str("irn", irn).
		Msg("[MOCK-FIRS] Invoice transmitted successfully")

	return resp, nil
}

func (m *MockTaxAuthority) VerifyIRN(ctx context.Context, irn string) (*models.FIRSResponse, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()

	resp, ok := m.registry[irn]
	if !ok {
		return &models.FIRSResponse{
			Status:       "not_found",
			IRN:          irn,
			ResponseCode: 404,
			ErrorMessage: "IRN not found in registry",
			TransmittedAt: time.Now().UTC(),
		}, nil
	}
	return resp, nil
}

func (m *MockTaxAuthority) CancelInvoice(ctx context.Context, irn string, reason string) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	resp, ok := m.registry[irn]
	if !ok {
		return fmt.Errorf("IRN %s not found", irn)
	}

	resp.Status = "cancelled"
	m.logger.Info().
		Str("irn", irn).
		Str("reason", reason).
		Msg("[MOCK-FIRS] Invoice cancelled")
	return nil
}
