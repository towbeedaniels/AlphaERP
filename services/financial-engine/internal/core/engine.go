package core

import (
	"context"
	"fmt"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type AccountRepository interface {
	GetByID(ctx context.Context, id uuid.UUID) (*models.Account, error)
	GetByCode(ctx context.Context, tenantID uuid.UUID, code string) (*models.Account, error)
	List(ctx context.Context, tenantID uuid.UUID) ([]*models.Account, error)
	Create(ctx context.Context, a *models.Account) error
	UpdateBalance(ctx context.Context, id uuid.UUID, amount decimal.Decimal) error
}

type JournalRepository interface {
	Create(ctx context.Context, entry *models.JournalEntry) error
	GetByID(ctx context.Context, id uuid.UUID) (*models.JournalEntry, error)
	List(ctx context.Context, tenantID uuid.UUID, opts models.JournalListOpts) ([]*models.JournalEntry, error)
	Post(ctx context.Context, id uuid.UUID) error
	Reverse(ctx context.Context, id uuid.UUID, reversalEntry *models.JournalEntry) error
	GetBalance(ctx context.Context, accountID uuid.UUID, asOf time.Time) (decimal.Decimal, error)
}

type TaxRepository interface {
	GetActiveRate(ctx context.Context, countryCode string, taxType models.TaxType, category string, asOf time.Time) (*models.TaxRate, error)
	ListRates(ctx context.Context, countryCode string, taxType models.TaxType) ([]*models.TaxRate, error)
	GetWHTMatrix(ctx context.Context, countryCode string) ([]models.WHTRateMatrix, error)
	GetPAYEBrackets(ctx context.Context, countryCode string, asOf time.Time) ([]models.PAYEBracket, error)
}

// Engine is the core double-entry accounting engine
type Engine struct {
	accounts AccountRepository
	journals JournalRepository
	taxes    TaxRepository
}

func NewEngine(accounts AccountRepository, journals JournalRepository, taxes TaxRepository) *Engine {
	return &Engine{
		accounts: accounts,
		journals: journals,
		taxes:    taxes,
	}
}

// PostJournalEntry validates and posts a journal entry
func (e *Engine) PostJournalEntry(ctx context.Context, req models.CreateJournalEntryRequest) (*models.JournalEntry, error) {
	if err := e.validateLineItems(ctx, req); err != nil {
		return nil, fmt.Errorf("validation failed: %w", err)
	}

	entry := &models.JournalEntry{
		ID:            uuid.New(),
		TenantID:      req.TenantID,
		TransactionID: uuid.New(),
		Reference:     req.Reference,
		Description:   req.Description,
		EntryDate:     req.EntryDate,
		Status:        models.JournalStatusDraft,
		Source:        req.Source,
		CreatedBy:     req.CreatedBy,
		LineItems:     make([]models.JournalLineItem, len(req.LineItems)),
		Dimensions:    req.Dimensions,
		CreatedAt:     time.Now().UTC(),
		UpdatedAt:     time.Now().UTC(),
	}

	for i, li := range req.LineItems {
		entry.LineItems[i] = models.JournalLineItem{
			ID:             uuid.New(),
			JournalEntryID: entry.ID,
			AccountID:      li.AccountID,
			DebitAmount:    li.DebitAmount,
			CreditAmount:   li.CreditAmount,
			Description:    li.Description,
			Dimensions:     li.Dimensions,
			CreatedAt:      time.Now().UTC(),
		}
	}

	if err := e.journals.Create(ctx, entry); err != nil {
		return nil, fmt.Errorf("failed to create journal entry: %w", err)
	}

	if err := e.journals.Post(ctx, entry.ID); err != nil {
		return nil, fmt.Errorf("failed to post journal entry: %w", err)
	}

	entry.Status = models.JournalStatusPosted
	now := time.Now().UTC()
	entry.PostDate = &now

	for _, li := range entry.LineItems {
		var delta decimal.Decimal
		if !li.DebitAmount.IsZero() {
			delta = li.DebitAmount
		} else {
			delta = li.CreditAmount.Neg()
		}
		if err := e.accounts.UpdateBalance(ctx, li.AccountID, delta); err != nil {
			return nil, fmt.Errorf("failed to update account balance: %w", err)
		}
	}

	return entry, nil
}

// ReverseJournalEntry reverses a posted journal entry
func (e *Engine) ReverseJournalEntry(ctx context.Context, entryID uuid.UUID, reason string, reversedBy uuid.UUID) (*models.JournalEntry, error) {
	original, err := e.journals.GetByID(ctx, entryID)
	if err != nil {
		return nil, fmt.Errorf("entry not found: %w", err)
	}

	switch original.Status {
	case models.JournalStatusReversed:
		return nil, models.ErrJournalReversed
	case models.JournalStatusDraft:
		return nil, fmt.Errorf("cannot reverse a draft journal entry; post it first")
	case models.JournalStatusVoid:
		return nil, fmt.Errorf("cannot reverse a void journal entry")
	case models.JournalStatusPosted:
		// proceed
	default:
		return nil, fmt.Errorf("cannot reverse journal entry with status %s", original.Status)
	}

	if time.Since(original.EntryDate) > 60*24*time.Hour {
		return nil, models.ErrCannotReverse
	}

	reversal := &models.JournalEntry{
		ID:            uuid.New(),
		TenantID:      original.TenantID,
		TransactionID: original.TransactionID,
		Reference:     fmt.Sprintf("REV-%s", original.Reference),
		Description:   fmt.Sprintf("Reversal: %s - %s", original.Description, reason),
		EntryDate:     time.Now().UTC(),
		Status:        models.JournalStatusPosted,
		Source:        "reversal",
		CreatedBy:     reversedBy,
		LineItems:     make([]models.JournalLineItem, len(original.LineItems)),
		CreatedAt:     time.Now().UTC(),
		UpdatedAt:     time.Now().UTC(),
	}

	for i, li := range original.LineItems {
		reversal.LineItems[i] = models.JournalLineItem{
			ID:             uuid.New(),
			JournalEntryID: reversal.ID,
			AccountID:      li.AccountID,
			DebitAmount:    li.CreditAmount,
			CreditAmount:   li.DebitAmount,
			Description:    fmt.Sprintf("Reversal: %s", li.Description),
			CreatedAt:      time.Now().UTC(),
		}
	}

	if err := e.journals.Reverse(ctx, entryID, reversal); err != nil {
		return nil, fmt.Errorf("failed to reverse entry: %w", err)
	}

	for _, li := range reversal.LineItems {
		var delta decimal.Decimal
		if !li.DebitAmount.IsZero() {
			delta = li.DebitAmount
		} else {
			delta = li.CreditAmount.Neg()
		}
		if err := e.accounts.UpdateBalance(ctx, li.AccountID, delta); err != nil {
			return nil, fmt.Errorf("failed to update account balance: %w", err)
		}
	}

	return reversal, nil
}

func (e *Engine) validateLineItems(ctx context.Context, req models.CreateJournalEntryRequest) error {
	if len(req.LineItems) < 2 {
		return fmt.Errorf("journal entry must have at least 2 line items")
	}

	var totalDebit, totalCredit decimal.Decimal
	for _, li := range req.LineItems {
		account, err := e.accounts.GetByID(ctx, li.AccountID)
		if err != nil {
			return fmt.Errorf("account %s: %w", li.AccountID, models.ErrAccountNotFound)
		}
		if !account.IsActive {
			return fmt.Errorf("account %s (%s): %w", account.Code, account.Name, models.ErrAccountInactive)
		}
		if li.DebitAmount.IsNegative() || li.CreditAmount.IsNegative() {
			return models.ErrNegativeAmount
		}
		if li.DebitAmount.IsZero() && li.CreditAmount.IsZero() {
			return models.ErrZeroAmount
		}
		if !li.DebitAmount.IsZero() && !li.CreditAmount.IsZero() {
			return models.ErrBothSidesPopulated
		}
		totalDebit = totalDebit.Add(li.DebitAmount)
		totalCredit = totalCredit.Add(li.CreditAmount)
	}

	if !totalDebit.Equal(totalCredit) {
		return models.ErrUnbalancedEntry
	}

	return nil
}

// GetAccountBalance returns the balance of an account
func (e *Engine) GetAccountBalance(ctx context.Context, accountID uuid.UUID, asOf time.Time) (decimal.Decimal, error) {
	return e.journals.GetBalance(ctx, accountID, asOf)
}

func (e *Engine) ListAccounts(ctx context.Context, tenantID uuid.UUID) ([]*models.Account, error) {
	return e.accounts.List(ctx, tenantID)
}

func (e *Engine) GetAccount(ctx context.Context, id uuid.UUID) (*models.Account, error) {
	return e.accounts.GetByID(ctx, id)
}

func (e *Engine) ListTaxRates(ctx context.Context, countryCode string, taxType models.TaxType) ([]*models.TaxRate, error) {
	return e.taxes.ListRates(ctx, countryCode, taxType)
}

func (e *Engine) GetWHTMatrix(ctx context.Context, countryCode string) ([]models.WHTRateMatrix, error) {
	return e.taxes.GetWHTMatrix(ctx, countryCode)
}

func (e *Engine) GetPAYEBrackets(ctx context.Context, countryCode string, asOf time.Time) ([]models.PAYEBracket, error) {
	return e.taxes.GetPAYEBrackets(ctx, countryCode, asOf)
}

// Journals returns the journal repository for direct listing/reporting access.
func (e *Engine) Journals() JournalRepository {
	return e.journals
}
