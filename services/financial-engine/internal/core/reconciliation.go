package core

import (
	"context"
	"fmt"
	"math"
	"strings"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type ReconciliationStatus string

const (
	ReconStatusMatched    ReconciliationStatus = "matched"
	ReconStatusPartial    ReconciliationStatus = "partial"
	ReconStatusUnmatched  ReconciliationStatus = "unmatched"
	ReconStatusManual     ReconciliationStatus = "manual_review"
)

type BankTransaction struct {
	ID             uuid.UUID       `json:"id"`
	TenantID       uuid.UUID       `json:"tenant_id"`
	AccountID      uuid.UUID       `json:"account_id"`
	Amount         decimal.Decimal `json:"amount"`
	TransactionDate time.Time      `json:"transaction_date"`
	Reference      string          `json:"reference"`
	Narration      string          `json:"narration"`
	Type           string          `json:"type"` // debit, credit
	BalanceAfter   decimal.Decimal `json:"balance_after"`
	Source         string          `json:"source"` // mono, csv, manual
	ExternalID     string          `json:"external_id"`
}

type LedgerEntry struct {
	ID             uuid.UUID       `json:"id"`
	TenantID       uuid.UUID       `json:"tenant_id"`
	JournalEntryID uuid.UUID       `json:"journal_entry_id"`
	AccountID      uuid.UUID       `json:"account_id"`
	Amount         decimal.Decimal `json:"amount"`
	EntryDate      time.Time       `json:"entry_date"`
	Reference      string          `json:"reference"`
	Description    string          `json:"description"`
	Matched        bool            `json:"matched"`
}

type MatchResult struct {
	BankTransactionID uuid.UUID           `json:"bank_transaction_id"`
	LedgerEntryID     uuid.UUID           `json:"ledger_entry_id"`
	Confidence        decimal.Decimal     `json:"confidence"` // 0.0 to 1.0
	MatchType         string              `json:"match_type"` // exact, fuzzy, manual
	Status            ReconciliationStatus `json:"status"`
	Notes             string              `json:"notes"`
	MatchedAt         time.Time           `json:"matched_at"`
	MatchedBy         string              `json:"matched_by"`
}

type ReconciliationEngine struct {
	engine *Engine
}

func NewReconciliationEngine(engine *Engine) *ReconciliationEngine {
	return &ReconciliationEngine{engine: engine}
}

// ThreePassReconciliation runs the 3-pass reconciliation process
// Pass 1: Exact match (amount + reference + date)
// Pass 2: Fuzzy match (amount tolerance + date range)
// Pass 3: Manual (unmatched items flagged for user)
func (r *ReconciliationEngine) ThreePassReconciliation(
	ctx context.Context,
	bankTxns []BankTransaction,
	ledgerEntries []LedgerEntry,
	dateToleranceDays int,
	amountTolerance decimal.Decimal,
) ([]MatchResult, []BankTransaction, []LedgerEntry, error) {
	var matches []MatchResult
	unmatchedBank := make([]BankTransaction, 0)
	unmatchedLedger := make([]LedgerEntry, 0)

	ledgerPool := make([]LedgerEntry, len(ledgerEntries))
	copy(ledgerPool, ledgerEntries)

	// Pass 1: Exact match
	for _, bt := range bankTxns {
		found := false
		for i, le := range ledgerPool {
			if le.Matched {
				continue
			}
			if r.exactMatch(bt, le) {
				matches = append(matches, MatchResult{
					BankTransactionID: bt.ID,
					LedgerEntryID:     le.ID,
					Confidence:        decimal.NewFromFloat(1.0),
					MatchType:         "exact",
					Status:            ReconStatusMatched,
					MatchedAt:         time.Now().UTC(),
				})
				ledgerPool[i].Matched = true
				found = true
				break
			}
		}
		if !found {
			unmatchedBank = append(unmatchedBank, bt)
		}
	}

	// Pass 2: Fuzzy match (on unmatched bank txns)
	var fuzzyUnmatched []BankTransaction
	for _, bt := range unmatchedBank {
		found := false
		for i, le := range ledgerPool {
			if le.Matched {
				continue
			}
			if r.fuzzyMatch(bt, le, dateToleranceDays, amountTolerance) {
				matches = append(matches, MatchResult{
					BankTransactionID: bt.ID,
					LedgerEntryID:     le.ID,
					Confidence:        decimal.NewFromFloat(0.85),
					MatchType:         "fuzzy",
					Status:            ReconStatusPartial,
					MatchedAt:         time.Now().UTC(),
				})
				ledgerPool[i].Matched = true
				found = true
				break
			}
		}
		if !found {
			fuzzyUnmatched = append(fuzzyUnmatched, bt)
		}
	}

	// Pass 3: Remaining unmatched go to manual review
	for _, bt := range fuzzyUnmatched {
		matches = append(matches, MatchResult{
			BankTransactionID: bt.ID,
			Confidence:        decimal.NewFromFloat(0),
			MatchType:         "manual",
			Status:            ReconStatusUnmatched,
			Notes:             "No match found. Requires manual review.",
			MatchedAt:         time.Now().UTC(),
		})
	}

	for _, le := range ledgerPool {
		if !le.Matched {
			unmatchedLedger = append(unmatchedLedger, le)
		}
	}

	return matches, fuzzyUnmatched, unmatchedLedger, nil
}

func (r *ReconciliationEngine) exactMatch(bt BankTransaction, le LedgerEntry) bool {
	if !bt.Amount.Equal(le.Amount) {
		return false
	}
	if !strings.EqualFold(strings.TrimSpace(bt.Reference), strings.TrimSpace(le.Reference)) {
		return false
	}
	dateDiff := bt.TransactionDate.Sub(le.EntryDate)
	return math.Abs(dateDiff.Hours()) <= 24 // same day
}

func (r *ReconciliationEngine) fuzzyMatch(bt BankTransaction, le LedgerEntry, dateToleranceDays int, amountTolerance decimal.Decimal) bool {
	amountDiff := bt.Amount.Sub(le.Amount).Abs()
	if amountDiff.GreaterThan(amountTolerance) {
		return false
	}

	dateDiff := bt.TransactionDate.Sub(le.EntryDate)
	if math.Abs(dateDiff.Hours()) > float64(dateToleranceDays*24) {
		return false
	}

	// Check narration contains reference keywords
	if le.Reference != "" && bt.Narration != "" {
		if strings.Contains(strings.ToLower(bt.Narration), strings.ToLower(le.Reference[:min(10, len(le.Reference))])) {
			return true
		}
	}

	return amountDiff.IsZero() && math.Abs(dateDiff.Hours()) <= 48
}

// RecordReconciliationEntry creates journal entries for a matched reconciliation
func (r *ReconciliationEngine) RecordReconciliationEntry(ctx context.Context, match MatchResult, tenantID, bankAccountID uuid.UUID, createdBy uuid.UUID) error {
	if match.Status != ReconStatusMatched {
		return fmt.Errorf("cannot record reconciliation for unmatched items")
	}

	req := models.CreateJournalEntryRequest{
		TenantID:    tenantID,
		Reference:   fmt.Sprintf("RECON-%s", match.MatchedAt.Format("20060102")),
		Description: fmt.Sprintf("Bank reconciliation match: %s", match.MatchType),
		EntryDate:   match.MatchedAt,
		Source:      "reconciliation",
		CreatedBy:   createdBy,
		LineItems: []models.CreateLineItem{
			{AccountID: bankAccountID, DebitAmount: decimal.Zero, CreditAmount: decimal.Zero},
		},
	}

	// TODO: Load actual amounts from the bank/ledger entry
	_, err := r.engine.PostJournalEntry(ctx, req)
	return err
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
