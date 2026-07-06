package core

import (
	"context"
	"fmt"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/shopspring/decimal"
)

type TaxCalculator struct {
	engine *Engine
}

func NewTaxCalculator(engine *Engine) *TaxCalculator {
	return &TaxCalculator{engine: engine}
}

// NGNVATRates holds Nigeria VAT rates
var NGNVATRates = struct {
	Standard decimal.Decimal
	Exempt   decimal.Decimal
	Zero     decimal.Decimal
}{
	Standard: decimal.NewFromFloat(0.075), // 7.5%
	Exempt:   decimal.NewFromFloat(0),
	Zero:     decimal.NewFromFloat(0),
}

// ComputeVAT computes VAT for a given amount
func (tc *TaxCalculator) ComputeVAT(amount decimal.Decimal, rate decimal.Decimal) (decimal.Decimal, error) {
	if rate.IsNegative() {
		return decimal.Zero, models.ErrInvalidTaxRate
	}
	return amount.Mul(rate).Round(2), nil
}

// ComputeWHT computes withholding tax based on transaction type and entity type
func (tc *TaxCalculator) ComputeWHT(ctx context.Context, countryCode string, transactionType string, amount decimal.Decimal, entityType string, asOf time.Time) (decimal.Decimal, decimal.Decimal, error) {
	matrix, err := tc.engine.taxes.GetWHTMatrix(ctx, countryCode)
	if err != nil {
		return decimal.Zero, decimal.Zero, err
	}

	var rate decimal.Decimal
	found := false
	for _, m := range matrix {
		if m.TransactionType == transactionType {
			switch entityType {
			case "resident_individual":
				rate = m.ResidentIndividual
			case "resident_corporate":
				rate = m.ResidentCorporate
			case "non_resident":
				rate = m.NonResident
			default:
				return decimal.Zero, decimal.Zero, fmt.Errorf("unknown entity type: %s", entityType)
			}
			found = true
			break
		}
	}
	if !found {
		return decimal.Zero, decimal.Zero, fmt.Errorf("no WHT rate found for transaction type: %s", transactionType)
	}

	whtAmount := amount.Mul(rate).Round(2)
	netAmount := amount.Sub(whtAmount)
	return whtAmount, netAmount, nil
}

// ComputePAYE computes PAYE tax based on NTA 2025 brackets
func (tc *TaxCalculator) ComputePAYE(ctx context.Context, countryCode string, grossPay decimal.Decimal, asOf time.Time) (decimal.Decimal, decimal.Decimal, error) {
	brackets, err := tc.engine.taxes.GetPAYEBrackets(ctx, countryCode, asOf)
	if err != nil {
		return decimal.Zero, decimal.Zero, err
	}

	tax := decimal.Zero
	remaining := grossPay

	for _, b := range brackets {
		if !remaining.IsPositive() {
			break
		}
		var bracketAmount decimal.Decimal
		if b.UpperBound.IsZero() {
			// UpperBound == 0 means "above this threshold" (infinite bracket)
			bracketAmount = remaining
		} else {
			bracketAmount = b.UpperBound.Sub(b.LowerBound)
			if bracketAmount.IsNegative() {
				bracketAmount = decimal.Zero
			}
		}
		if remaining.LessThanOrEqual(bracketAmount) {
			tax = tax.Add(remaining.Mul(b.Rate))
			remaining = decimal.Zero
		} else {
			tax = tax.Add(bracketAmount.Mul(b.Rate))
			remaining = remaining.Sub(bracketAmount)
		}
	}

	return tax.Round(2), grossPay.Sub(tax).Round(2), nil
}

// ComputeStatutoryDeductions computes all Nigerian statutory deductions
type StatutoryDeductions struct {
	PAYETax    decimal.Decimal
	PensionEE  decimal.Decimal
	PensionER  decimal.Decimal
	NSITF      decimal.Decimal
	ITF        decimal.Decimal
	NHF        decimal.Decimal
	DevLevy    decimal.Decimal
	TotalEE    decimal.Decimal
	TotalER    decimal.Decimal
	NetPay     decimal.Decimal
}

func (tc *TaxCalculator) ComputeStatutoryDeductions(ctx context.Context, countryCode string, grossPay decimal.Decimal, asOf time.Time) (*StatutoryDeductions, error) {
	if countryCode != "NG" {
		return &StatutoryDeductions{NetPay: grossPay}, nil
	}

	payeTax, _, err := tc.ComputePAYE(ctx, countryCode, grossPay, asOf)
	if err != nil {
		return nil, err
	}

	// Pension: Employee 10%, Employer 8%
	pensionEE := grossPay.Mul(decimal.NewFromFloat(0.10)).Round(2)
	pensionER := grossPay.Mul(decimal.NewFromFloat(0.08)).Round(2)

	// NSITF: 1% (employer)
	nsitf := grossPay.Mul(decimal.NewFromFloat(0.01)).Round(2)

	// ITF: 1% (employer)
	itf := grossPay.Mul(decimal.NewFromFloat(0.01)).Round(2)

	// NHF: 2.5% (employer)
	nhf := grossPay.Mul(decimal.NewFromFloat(0.025)).Round(2)

	// Development Levy: 4% (employer, new from NTA 2025)
	devLevy := grossPay.Mul(decimal.NewFromFloat(0.04)).Round(2)

	totalEE := pensionEE
	totalER := pensionER.Add(nsitf).Add(itf).Add(nhf).Add(devLevy)
	netPay := grossPay.Sub(payeTax).Sub(pensionEE)

	return &StatutoryDeductions{
		PAYETax:   payeTax,
		PensionEE: pensionEE,
		PensionER: pensionER,
		NSITF:     nsitf,
		ITF:       itf,
		NHF:       nhf,
		DevLevy:   devLevy,
		TotalEE:   totalEE,
		TotalER:   totalER,
		NetPay:    netPay,
	}, nil
}
