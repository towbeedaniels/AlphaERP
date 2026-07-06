package models

import "errors"

var (
	ErrNegativeAmount      = errors.New("amount cannot be negative")
	ErrZeroAmount          = errors.New("amount cannot be zero")
	ErrBothSidesPopulated  = errors.New("line item cannot have both debit and credit")
	ErrUnbalancedEntry     = errors.New("journal entry debits must equal credits")
	ErrAccountNotFound     = errors.New("account not found")
	ErrAccountInactive     = errors.New("account is inactive")
	ErrInvalidAccountType  = errors.New("invalid account type for this transaction")
	ErrJournalAlreadyPosted = errors.New("journal entry already posted")
	ErrJournalReversed     = errors.New("journal entry has been reversed")
	ErrCannotReverse       = errors.New("cannot reverse a journal entry older than 60 days")
	ErrInvalidTaxRate      = errors.New("invalid tax rate")
	ErrTaxExpired          = errors.New("tax rate has expired")
	ErrCurrencyMismatch    = errors.New("currency mismatch between accounts")
	ErrTenantMismatch      = errors.New("tenant ID mismatch")
	ErrInsufficientBalance = errors.New("insufficient account balance")
)
