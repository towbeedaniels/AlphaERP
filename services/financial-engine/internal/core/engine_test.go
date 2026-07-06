package core

import (
	"context"
	"testing"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type mockAcctRepo struct {
	accounts map[uuid.UUID]*models.Account
}

func (m *mockAcctRepo) GetByID(_ context.Context, id uuid.UUID) (*models.Account, error) {
	a, ok := m.accounts[id]
	if !ok {
		return nil, models.ErrAccountNotFound
	}
	return a, nil
}
func (m *mockAcctRepo) GetByCode(_ context.Context, tenantID uuid.UUID, code string) (*models.Account, error) {
	for _, a := range m.accounts {
		if a.TenantID == tenantID && a.Code == code {
			return a, nil
		}
	}
	return nil, models.ErrAccountNotFound
}
func (m *mockAcctRepo) List(_ context.Context, _ uuid.UUID) ([]*models.Account, error) {
	var out []*models.Account
	for _, a := range m.accounts {
		out = append(out, a)
	}
	return out, nil
}
func (m *mockAcctRepo) Create(_ context.Context, a *models.Account) error { m.accounts[a.ID] = a; return nil }
func (m *mockAcctRepo) UpdateBalance(_ context.Context, id uuid.UUID, amount decimal.Decimal) error {
	m.accounts[id].CurrentBalance = m.accounts[id].CurrentBalance.Add(amount)
	return nil
}

type mockJrnlRepo struct {
	entries map[uuid.UUID]*models.JournalEntry
	posted  map[uuid.UUID]bool
}

func (m *mockJrnlRepo) Create(_ context.Context, e *models.JournalEntry) error { m.entries[e.ID] = e; return nil }
func (m *mockJrnlRepo) GetByID(_ context.Context, id uuid.UUID) (*models.JournalEntry, error) {
	e, ok := m.entries[id]
	if !ok {
		return nil, models.ErrJournalAlreadyPosted
	}
	return e, nil
}
func (m *mockJrnlRepo) List(_ context.Context, _ uuid.UUID, _ models.JournalListOpts) ([]*models.JournalEntry, error) {
	var out []*models.JournalEntry
	for _, e := range m.entries {
		out = append(out, e)
	}
	return out, nil
}
func (m *mockJrnlRepo) Post(_ context.Context, id uuid.UUID) error      { m.posted[id] = true; return nil }
func (m *mockJrnlRepo) Reverse(_ context.Context, id uuid.UUID, rev *models.JournalEntry) error {
	m.entries[rev.ID] = rev
	delete(m.posted, id)
	return nil
}
func (m *mockJrnlRepo) GetBalance(_ context.Context, accountID uuid.UUID, _ time.Time) (decimal.Decimal, error) {
	var bal decimal.Decimal
	for _, e := range m.entries {
		if e.Status != models.JournalStatusPosted {
			continue
		}
		for _, li := range e.LineItems {
			if li.AccountID == accountID {
				bal = bal.Add(li.DebitAmount).Sub(li.CreditAmount)
			}
		}
	}
	return bal, nil
}

type mockTxRepo struct{}

func (m *mockTxRepo) GetActiveRate(_ context.Context, _ string, _ models.TaxType, _ string, _ time.Time) (*models.TaxRate, error) {
	return &models.TaxRate{Rate: decimal.NewFromFloat(7.5)}, nil
}
func (m *mockTxRepo) ListRates(_ context.Context, _ string, _ models.TaxType) ([]*models.TaxRate, error) { return nil, nil }
func (m *mockTxRepo) GetWHTMatrix(_ context.Context, _ string) ([]models.WHTRateMatrix, error)  { return nil, nil }
func (m *mockTxRepo) GetPAYEBrackets(_ context.Context, _ string, _ time.Time) ([]models.PAYEBracket, error) {
	return nil, nil
}

func acct(idStr, code, name string, acctType models.AccountType) (uuid.UUID, *models.Account) {
	id := uuid.MustParse(idStr)
	return id, &models.Account{ID: id, Code: code, Name: name, AccountType: acctType, IsActive: true}
}

func setupEng() (*Engine, uuid.UUID, context.Context) {
	revID, rev := acct("40000000-0000-0000-0000-000000000000", "4000", "Revenue", models.AccountTypeRevenue)
	recID, rec := acct("10000000-0000-0000-0000-000000000000", "1000", "Receivable", models.AccountTypeAsset)
	ctx := context.Background()
	tenantID := uuid.New()
	rev.TenantID = tenantID
	rec.TenantID = tenantID
	e := NewEngine(
		&mockAcctRepo{accounts: map[uuid.UUID]*models.Account{revID: rev, recID: rec}},
		&mockJrnlRepo{entries: map[uuid.UUID]*models.JournalEntry{}, posted: map[uuid.UUID]bool{}},
		&mockTxRepo{},
	)
	return e, tenantID, ctx
}

func TestPostJournalEntry(t *testing.T) {
	e, tenantID, ctx := setupEng()

	req := models.CreateJournalEntryRequest{
		TenantID: tenantID, Reference: "INV-001", Description: "Sale", EntryDate: time.Now().UTC(),
		Source: "manual", CreatedBy: uuid.New(),
		LineItems: []models.CreateLineItem{
			{AccountID: uuid.MustParse("10000000-0000-0000-0000-000000000000"), Description: "DR", DebitAmount: decimal.NewFromFloat(1000)},
			{AccountID: uuid.MustParse("40000000-0000-0000-0000-000000000000"), Description: "CR", CreditAmount: decimal.NewFromFloat(1000)},
		},
	}
	entry, err := e.PostJournalEntry(ctx, req)
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	if entry.ID == uuid.Nil {
		t.Fatal("expected entry ID to be set")
	}
	if entry.Status != models.JournalStatusPosted {
		t.Fatalf("expected Posted, got %v", entry.Status)
	}
}

func TestPostJournalEntryUnbalanced(t *testing.T) {
	e, tenantID, ctx := setupEng()
	req := models.CreateJournalEntryRequest{
		TenantID: tenantID, Reference: "INV-002", Description: "Unbalanced", EntryDate: time.Now().UTC(),
		Source: "manual", CreatedBy: uuid.New(),
		LineItems: []models.CreateLineItem{
			{AccountID: uuid.MustParse("10000000-0000-0000-0000-000000000000"), DebitAmount: decimal.NewFromFloat(500)},
			{AccountID: uuid.MustParse("40000000-0000-0000-0000-000000000000"), CreditAmount: decimal.NewFromFloat(1000)},
		},
	}
	_, err := e.PostJournalEntry(ctx, req)
	if err == nil {
		t.Fatal("expected error for unbalanced entry")
	}
}

func TestReverseJournalEntry(t *testing.T) {
	e, tenantID, ctx := setupEng()
	req := models.CreateJournalEntryRequest{
		TenantID: tenantID, Reference: "INV-REV", Description: "Reversal test", EntryDate: time.Now().UTC(),
		Source: "manual", CreatedBy: uuid.New(),
		LineItems: []models.CreateLineItem{
			{AccountID: uuid.MustParse("10000000-0000-0000-0000-000000000000"), DebitAmount: decimal.NewFromFloat(500)},
			{AccountID: uuid.MustParse("40000000-0000-0000-0000-000000000000"), CreditAmount: decimal.NewFromFloat(500)},
		},
	}
	original, err := e.PostJournalEntry(ctx, req)
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	reversal, err := e.ReverseJournalEntry(ctx, original.ID, "Correction", uuid.New())
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	if reversal.Status != models.JournalStatusPosted {
		t.Fatalf("expected Posted, got %v", reversal.Status)
	}
}

func TestGetAccountBalance(t *testing.T) {
	e, tenantID, ctx := setupEng()
	req := models.CreateJournalEntryRequest{
		TenantID: tenantID, Reference: "INV-BAL", Description: "Balance test", EntryDate: time.Now().UTC(),
		Source: "manual", CreatedBy: uuid.New(),
		LineItems: []models.CreateLineItem{
			{AccountID: uuid.MustParse("10000000-0000-0000-0000-000000000000"), DebitAmount: decimal.NewFromFloat(2000)},
			{AccountID: uuid.MustParse("40000000-0000-0000-0000-000000000000"), CreditAmount: decimal.NewFromFloat(2000)},
		},
	}
	_, err := e.PostJournalEntry(ctx, req)
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	bal, err := e.GetAccountBalance(ctx, uuid.MustParse("40000000-0000-0000-0000-000000000000"), time.Now())
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	if !bal.Equal(decimal.NewFromFloat(-2000)) {
		t.Fatalf("expected -2000, got %v", bal)
	}
}

func TestPostJournalEntryInactiveAccount(t *testing.T) {
	e, tenantID, ctx := setupEng()
	// Make revenue inactive
	e.accounts.(*mockAcctRepo).accounts[uuid.MustParse("40000000-0000-0000-0000-000000000000")].IsActive = false

	req := models.CreateJournalEntryRequest{
		TenantID: tenantID, Reference: "INV-003", Description: "Inactive", EntryDate: time.Now().UTC(),
		Source: "manual", CreatedBy: uuid.New(),
		LineItems: []models.CreateLineItem{
			{AccountID: uuid.MustParse("10000000-0000-0000-0000-000000000000"), DebitAmount: decimal.NewFromFloat(100)},
			{AccountID: uuid.MustParse("40000000-0000-0000-0000-000000000000"), CreditAmount: decimal.NewFromFloat(100)},
		},
	}
	_, err := e.PostJournalEntry(ctx, req)
	if err == nil {
		t.Fatal("expected error for inactive account")
	}
}
