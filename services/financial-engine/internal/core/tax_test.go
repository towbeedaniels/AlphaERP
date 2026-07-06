package core

import (
	"context"
	"testing"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type mockTaxRepo2 struct{}

func (m *mockTaxRepo2) GetActiveRate(_ context.Context, _ string, taxType models.TaxType, _ string, _ time.Time) (*models.TaxRate, error) {
	switch taxType {
	case models.TaxTypeVAT:
		return &models.TaxRate{Rate: decimal.NewFromFloat(7.5)}, nil
	case models.TaxTypeWHT:
		return &models.TaxRate{Rate: decimal.NewFromFloat(5)}, nil
	}
	return nil, nil
}
func (m *mockTaxRepo2) ListRates(_ context.Context, _ string, _ models.TaxType) ([]*models.TaxRate, error) { return nil, nil }
func (m *mockTaxRepo2) GetWHTMatrix(_ context.Context, _ string) ([]models.WHTRateMatrix, error) {
	return []models.WHTRateMatrix{
		{TransactionType: "maintenance", ResidentCorporate: decimal.NewFromFloat(0.05), ResidentIndividual: decimal.NewFromFloat(0.05)},
	}, nil
}
func (m *mockTaxRepo2) GetPAYEBrackets(_ context.Context, _ string, _ time.Time) ([]models.PAYEBracket, error) {
	return []models.PAYEBracket{
		{LowerBound: decimal.Zero, UpperBound: decimal.NewFromFloat(300000), Rate: decimal.Zero},
		{LowerBound: decimal.NewFromFloat(300001), UpperBound: decimal.NewFromFloat(600000), Rate: decimal.NewFromFloat(0.075)},
		{LowerBound: decimal.NewFromFloat(600001), UpperBound: decimal.NewFromFloat(1100000), Rate: decimal.NewFromFloat(0.11)},
		{LowerBound: decimal.NewFromFloat(1100001), UpperBound: decimal.NewFromFloat(1600000), Rate: decimal.NewFromFloat(0.15)},
		{LowerBound: decimal.NewFromFloat(1600001), UpperBound: decimal.NewFromFloat(3200000), Rate: decimal.NewFromFloat(0.19)},
		{LowerBound: decimal.NewFromFloat(3200001), UpperBound: decimal.NewFromFloat(0), Rate: decimal.NewFromFloat(0.21)},
	}, nil
}

func setupTaxEngine() *Engine {
	revID := uuid.New()
	recID := uuid.New()
	tenantID := uuid.New()
	accts := &mockAcctRepo{accounts: map[uuid.UUID]*models.Account{
		revID: {ID: revID, TenantID: tenantID, Code: "4000", Name: "Revenue", AccountType: models.AccountTypeRevenue, IsActive: true},
		recID: {ID: recID, TenantID: tenantID, Code: "1000", Name: "Receivable", AccountType: models.AccountTypeAsset, IsActive: true},
	}}
	journals := &mockJrnlRepo{entries: map[uuid.UUID]*models.JournalEntry{}, posted: map[uuid.UUID]bool{}}
	taxes := &mockTaxRepo2{}
	return NewEngine(accts, journals, taxes)
}

func TestComputeVAT(t *testing.T) {
	tc := NewTaxCalculator(setupTaxEngine())
	vat, err := tc.ComputeVAT(decimal.NewFromFloat(100000), decimal.NewFromFloat(0.075))
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	expected := decimal.NewFromFloat(7500)
	if !vat.Equal(expected) {
		t.Fatalf("expected %v, got %v", expected, vat)
	}
}

func TestComputeVATZeroAmount(t *testing.T) {
	tc := NewTaxCalculator(setupTaxEngine())
	vat, err := tc.ComputeVAT(decimal.Zero, decimal.NewFromFloat(0.075))
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	if !vat.Equal(decimal.Zero) {
		t.Fatalf("expected 0, got %v", vat)
	}
}

func TestComputeVATNegativeRate(t *testing.T) {
	tc := NewTaxCalculator(setupTaxEngine())
	_, err := tc.ComputeVAT(decimal.NewFromFloat(1000), decimal.NewFromFloat(-0.05))
	if err == nil {
		t.Fatal("expected error for negative rate")
	}
}

func TestComputeWHT(t *testing.T) {
	tc := NewTaxCalculator(setupTaxEngine())
	wht, net, err := tc.ComputeWHT(context.Background(), "NG", "maintenance", decimal.NewFromFloat(100000), "resident_corporate", time.Now())
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	expectedWHT := decimal.NewFromFloat(5000)
	expectedNet := decimal.NewFromFloat(95000)
	if !wht.Equal(expectedWHT) {
		t.Fatalf("expected WHT %v, got %v", expectedWHT, wht)
	}
	if !net.Equal(expectedNet) {
		t.Fatalf("expected net %v, got %v", expectedNet, net)
	}
}

func TestComputeWHTUnknownType(t *testing.T) {
	tc := NewTaxCalculator(setupTaxEngine())
	_, _, err := tc.ComputeWHT(context.Background(), "NG", "unknown_type", decimal.NewFromFloat(50000), "resident_corporate", time.Now())
	if err == nil {
		t.Fatal("expected error for unknown transaction type")
	}
}

func TestComputePAYE(t *testing.T) {
	tc := NewTaxCalculator(setupTaxEngine())
	tax, netPay, err := tc.ComputePAYE(context.Background(), "NG", decimal.NewFromFloat(500000), time.Now())
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	if tax.LessThan(decimal.Zero) {
		t.Fatal("PAYE should be non-negative")
	}
	if tax.Add(netPay).GreaterThan(decimal.NewFromFloat(500000)) {
		t.Fatal("tax + netPay should not exceed gross")
	}
}

func TestComputeStatutoryDeductions(t *testing.T) {
	tc := NewTaxCalculator(setupTaxEngine())
	ded, err := tc.ComputeStatutoryDeductions(context.Background(), "NG", decimal.NewFromFloat(500000), time.Now())
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	if ded.NetPay.LessThan(decimal.Zero) {
		t.Fatal("net pay should be non-negative")
	}
	if ded.PensionER.LessThanOrEqual(decimal.Zero) {
		t.Fatal("employer pension should be non-zero")
	}
	if ded.DevLevy.LessThanOrEqual(decimal.Zero) {
		t.Fatal("development levy should be non-zero for NG")
	}
}

func TestPAYEBracketsNTA2025(t *testing.T) {
	tc := NewTaxCalculator(setupTaxEngine())
	cases := []struct {
		gross float64
		lo    float64
		hi    float64
	}{
		{250000, 0, 0},
		{500000, 10000, 25000},
		{1000000, 55000, 75000},
		{5000000, 750000, 900000},
	}
	for _, c := range cases {
		tax, _, err := tc.ComputePAYE(context.Background(), "NG", decimal.NewFromFloat(c.gross), time.Now())
		if err != nil {
			t.Fatalf("gross %.0f: unexpected error: %v", c.gross, err)
		}
		taxF, _ := tax.Float64()
		if taxF < c.lo || taxF > c.hi {
			t.Fatalf("gross %.0f: PAYE %.2f not in [%.0f, %.0f]", c.gross, taxF, c.lo, c.hi)
		}
	}
}
