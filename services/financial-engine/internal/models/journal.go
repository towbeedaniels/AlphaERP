package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type JournalStatus string

const (
	JournalStatusDraft     JournalStatus = "draft"
	JournalStatusPosted    JournalStatus = "posted"
	JournalStatusReversed  JournalStatus = "reversed"
	JournalStatusVoid      JournalStatus = "void"
)

type JournalEntry struct {
	ID              uuid.UUID            `json:"id" db:"id"`
	TenantID        uuid.UUID            `json:"tenant_id" db:"tenant_id"`
	TransactionID   uuid.UUID            `json:"transaction_id" db:"transaction_id"`
	Reference       string               `json:"reference" db:"reference"`
	Description     string               `json:"description" db:"description"`
	EntryDate       time.Time            `json:"entry_date" db:"entry_date"`
	PostDate        *time.Time           `json:"post_date,omitempty" db:"post_date"`
	Status          JournalStatus        `json:"status" db:"status"`
	Source          string               `json:"source" db:"source"` // wo_invoice, payroll, manual, etc.
	CreatedBy       uuid.UUID            `json:"created_by" db:"created_by"`
	LineItems       []JournalLineItem    `json:"line_items" db:"-"`
	Dimensions      *JournalDimensions   `json:"dimensions,omitempty" db:"-"`
	CreatedAt       time.Time            `json:"created_at" db:"created_at"`
	UpdatedAt       time.Time            `json:"updated_at" db:"updated_at"`
}

type JournalLineItem struct {
	ID              uuid.UUID          `json:"id" db:"id"`
	JournalEntryID  uuid.UUID          `json:"journal_entry_id" db:"journal_entry_id"`
	AccountID       uuid.UUID          `json:"account_id" db:"account_id"`
	DebitAmount     decimal.Decimal    `json:"debit_amount" db:"debit_amount"`
	CreditAmount    decimal.Decimal    `json:"credit_amount" db:"credit_amount"`
	Description     string             `json:"description" db:"description"`
	Dimensions      *JournalDimensions `json:"dimensions,omitempty" db:"-"`
	CreatedAt       time.Time          `json:"created_at" db:"created_at"`
}

func (l JournalLineItem) Validate() error {
	if l.DebitAmount.IsNegative() || l.CreditAmount.IsNegative() {
		return ErrNegativeAmount
	}
	if l.DebitAmount.IsZero() && l.CreditAmount.IsZero() {
		return ErrZeroAmount
	}
	if !l.DebitAmount.IsZero() && !l.CreditAmount.IsZero() {
		return ErrBothSidesPopulated
	}
	return nil
}

type JournalDimensions struct {
	SiteID      *uuid.UUID `json:"site_id,omitempty" db:"site_id"`
	ClientID    *uuid.UUID `json:"client_id,omitempty" db:"client_id"`
	CostCenterID *uuid.UUID `json:"cost_center_id,omitempty" db:"cost_center_id"`
	AssetID     *uuid.UUID `json:"asset_id,omitempty" db:"asset_id"`
	ProjectID   *uuid.UUID `json:"project_id,omitempty" db:"project_id"`
}

type CreateJournalEntryRequest struct {
	TenantID      uuid.UUID           `json:"tenant_id" validate:"required"`
	Reference     string              `json:"reference" validate:"required"`
	Description   string              `json:"description" validate:"required"`
	EntryDate     time.Time           `json:"entry_date" validate:"required"`
	Source        string              `json:"source" validate:"required"`
	CreatedBy     uuid.UUID           `json:"created_by" validate:"required"`
	LineItems     []CreateLineItem    `json:"line_items" validate:"required,min=2"`
	Dimensions    *JournalDimensions  `json:"dimensions,omitempty"`
}

type CreateLineItem struct {
	AccountID   uuid.UUID          `json:"account_id" validate:"required"`
	DebitAmount decimal.Decimal    `json:"debit_amount"`
	CreditAmount decimal.Decimal   `json:"credit_amount"`
	Description string             `json:"description"`
	Dimensions  *JournalDimensions `json:"dimensions,omitempty"`
}

// JournalListOpts is the filter/query options for listing journal entries
type JournalListOpts struct {
	FromDate *time.Time
	ToDate   *time.Time
	Source   string
	Status   JournalStatus
	Limit    int
	Offset   int
}
