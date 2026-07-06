package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type AccountType string

const (
	AccountTypeAsset         AccountType = "asset"
	AccountTypeLiability     AccountType = "liability"
	AccountTypeEquity        AccountType = "equity"
	AccountTypeRevenue       AccountType = "revenue"
	AccountTypeExpense       AccountType = "expense"
	AccountTypeContraAsset   AccountType = "contra_asset"
	AccountTypeContraLiability AccountType = "contra_liability"
)

type AccountNormalBalance string

const (
	NormalBalanceDebit  AccountNormalBalance = "debit"
	NormalBalanceCredit AccountNormalBalance = "credit"
)

func (t AccountType) NormalBalance() AccountNormalBalance {
	switch t {
	case AccountTypeAsset, AccountTypeExpense, AccountTypeContraAsset, AccountTypeContraLiability:
		return NormalBalanceDebit
	case AccountTypeLiability, AccountTypeEquity, AccountTypeRevenue:
		return NormalBalanceCredit
	default:
		return NormalBalanceDebit
	}
}

type Account struct {
	ID              uuid.UUID       `json:"id" db:"id"`
	TenantID        uuid.UUID       `json:"tenant_id" db:"tenant_id"`
	Code            string          `json:"code" db:"code"`
	Name            string          `json:"name" db:"name"`
	Description     string          `json:"description" db:"description"`
	AccountType     AccountType     `json:"account_type" db:"account_type"`
	ParentID        *uuid.UUID      `json:"parent_id,omitempty" db:"parent_id"`
	IsActive        bool            `json:"is_active" db:"is_active"`
	OpeningBalance  decimal.Decimal `json:"opening_balance" db:"opening_balance"`
	CurrentBalance  decimal.Decimal `json:"current_balance" db:"current_balance"`
	Currency        string          `json:"currency" db:"currency"`
	CreatedAt       time.Time       `json:"created_at" db:"created_at"`
	UpdatedAt       time.Time       `json:"updated_at" db:"updated_at"`
}

type CreateAccountRequest struct {
	TenantID    uuid.UUID   `json:"tenant_id" validate:"required"`
	Code        string      `json:"code" validate:"required,max=20"`
	Name        string      `json:"name" validate:"required,max=200"`
	Description string      `json:"description" validate:"max=500"`
	AccountType AccountType `json:"account_type" validate:"required"`
	ParentID    *uuid.UUID  `json:"parent_id"`
	Currency    string      `json:"currency" validate:"required,len=3"`
}
