package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type TaxType string

const (
	TaxTypeVAT       TaxType = "vat"
	TaxTypeWHT       TaxType = "wht"
	TaxTypePAYE      TaxType = "paye"
	TaxTypePension   TaxType = "pension"
	TaxTypeNSITF     TaxType = "nsitf"
	TaxTypeITF       TaxType = "itf"
	TaxTypeNHF       TaxType = "nhf"
	TaxTypeDevLevy   TaxType = "development_levy"
	TaxTypeCIT       TaxType = "cit"
)

type TaxRate struct {
	ID           uuid.UUID       `json:"id" db:"id"`
	CountryCode  string          `json:"country_code" db:"country_code"` // NG, GH, KE
	TaxType      TaxType         `json:"tax_type" db:"tax_type"`
	Name         string          `json:"name" db:"name"`
	Rate         decimal.Decimal `json:"rate" db:"rate"`
	Description  string          `json:"description" db:"description"`
	Category     string          `json:"category" db:"category"`
	EffectiveFrom time.Time      `json:"effective_from" db:"effective_from"`
	EffectiveTo  *time.Time      `json:"effective_to,omitempty" db:"effective_to"`
	IsActive     bool            `json:"is_active" db:"is_active"`
	Metadata     map[string]interface{} `json:"metadata,omitempty" db:"metadata"`
	CreatedAt    time.Time       `json:"created_at" db:"created_at"`
}

// WHTRateMatrix defines WHT rates by transaction type and entity type
type WHTRateMatrix struct {
	TransactionType  string          `json:"transaction_type"` // management, professional, technical, etc.
	ResidentIndividual decimal.Decimal `json:"resident_individual"`
	ResidentCorporate  decimal.Decimal `json:"resident_corporate"`
	NonResident       decimal.Decimal `json:"non_resident"`
}

// PAYEBracket defines a PAYE tax bracket
type PAYEBracket struct {
	LowerBound decimal.Decimal `json:"lower_bound"`
	UpperBound decimal.Decimal `json:"upper_bound"`
	Rate       decimal.Decimal `json:"rate"`
}

type FIRSInvoiceRequest struct {
	InvoiceID     uuid.UUID          `json:"invoice_id"`
	IRN           string             `json:"irn"`
	CSID          string             `json:"csid"`
	InvoiceNumber string             `json:"invoice_number"`
	InvoiceDate   time.Time          `json:"invoice_date"`
	SellerTIN     string             `json:"seller_tin"`
	BuyerTIN      string             `json:"buyer_tin"`
	TotalAmount   decimal.Decimal    `json:"total_amount"`
	VATAmount     decimal.Decimal    `json:"vat_amount"`
	WHTAmount     decimal.Decimal    `json:"wht_amount"`
	NetAmount     decimal.Decimal    `json:"net_amount"`
	LineItems     []FIRSLineItem     `json:"line_items"`
	Signature     string             `json:"signature"`
	QRCode        string             `json:"qr_code"`
}

type FIRSLineItem struct {
	Description string          `json:"description"`
	Quantity    decimal.Decimal `json:"quantity"`
	UnitPrice   decimal.Decimal `json:"unit_price"`
	TaxRate     decimal.Decimal `json:"tax_rate"`
	TaxAmount   decimal.Decimal `json:"tax_amount"`
	TotalAmount decimal.Decimal `json:"total_amount"`
}

// FIRSResponse is the response from a tax authority transmission
type FIRSResponse struct {
	Status         string          `json:"status"`         // success, error, pending
	IRN            string          `json:"irn"`            // assigned IRN (may differ from request)
	CSID           string          `json:"csid"`           // Company Serial ID
	InvoiceNumber  string          `json:"invoice_number"`
	QRCode         string          `json:"qr_code"`        // base64 PNG
	Signature      string          `json:"signature"`      // digital signature
	ResponseCode   int             `json:"response_code"`  // HTTP-style code
	ResponseBody   string          `json:"response_body"`  // raw response body for audit
	ErrorMessage   string          `json:"error_message,omitempty"`
	TransmittedAt  time.Time       `json:"transmitted_at"`
}

// TransmissionStatus represents the state of an invoice transmission to FIRS
type TransmissionStatus string

const (
	TransmissionStatusPending  TransmissionStatus = "pending"
	TransmissionStatusSent     TransmissionStatus = "sent"
	TransmissionStatusFailed   TransmissionStatus = "failed"
	TransmissionStatusRetrying TransmissionStatus = "retrying"
)

// InvoiceTransmission records a transmission attempt to the tax authority
type InvoiceTransmission struct {
	ID              uuid.UUID          `json:"id" db:"id"`
	TenantID        uuid.UUID          `json:"tenant_id" db:"tenant_id"`
	InvoiceID       uuid.UUID          `json:"invoice_id" db:"invoice_id"`
	InvoiceNumber   string             `json:"invoice_number" db:"invoice_number"`
	IRN             string             `json:"irn" db:"irn"`
	CSID            string             `json:"csid" db:"csid"`
	Status          TransmissionStatus `json:"status" db:"status"`
	Authority       string             `json:"authority" db:"authority"` // firs, mock, partner
	AttemptCount    int                `json:"attempt_count" db:"attempt_count"`
	MaxAttempts     int                `json:"max_attempts" db:"max_attempts"`
	LastResponseCode int               `json:"last_response_code" db:"last_response_code"`
	LastResponseBody string            `json:"last_response_body" db:"last_response_body"`
	LastError       string             `json:"last_error" db:"last_error"`
	QRCode          string             `json:"qr_code" db:"qr_code"`
	Signature       string             `json:"signature" db:"signature"`
	TransmittedAt   *time.Time         `json:"transmitted_at,omitempty" db:"transmitted_at"`
	NextRetryAt     *time.Time         `json:"next_retry_at,omitempty" db:"next_retry_at"`
	CreatedAt       time.Time          `json:"created_at" db:"created_at"`
	UpdatedAt       time.Time          `json:"updated_at" db:"updated_at"`
}
