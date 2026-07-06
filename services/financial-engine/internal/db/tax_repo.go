package db

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/shopspring/decimal"
)

type TaxRepository struct {
	pool *pgxpool.Pool
}

func NewTaxRepository(pool *pgxpool.Pool) *TaxRepository {
	return &TaxRepository{pool: pool}
}

func (r *TaxRepository) GetActiveRate(ctx context.Context, countryCode string, taxType models.TaxType, category string, asOf time.Time) (*models.TaxRate, error) {
	query := `SELECT id, country_code, tax_type, name, rate, description, category, effective_from, effective_to, is_active, metadata, created_at FROM tax_rates WHERE country_code = $1 AND tax_type = $2 AND category = $3 AND effective_from <= $4 AND (effective_to IS NULL OR effective_to >= $4) AND is_active = true ORDER BY effective_from DESC LIMIT 1`

	row := r.pool.QueryRow(ctx, query, countryCode, taxType, category, asOf)
	var tr models.TaxRate
	err := row.Scan(&tr.ID, &tr.CountryCode, &tr.TaxType, &tr.Name, &tr.Rate, &tr.Description, &tr.Category, &tr.EffectiveFrom, &tr.EffectiveTo, &tr.IsActive, &tr.Metadata, &tr.CreatedAt)
	if err != nil {
		return nil, fmt.Errorf("get active tax rate: %w", err)
	}
	return &tr, nil
}

func (r *TaxRepository) ListRates(ctx context.Context, countryCode string, taxType models.TaxType) ([]*models.TaxRate, error) {
	var rows pgx.Rows
	var err error

	if taxType == "" {
		rows, err = r.pool.Query(ctx, `SELECT id, country_code, tax_type, name, rate, description, category, effective_from, effective_to, is_active, metadata, created_at FROM tax_rates WHERE country_code = $1 ORDER BY tax_type, effective_from DESC`, countryCode)
	} else {
		rows, err = r.pool.Query(ctx, `SELECT id, country_code, tax_type, name, rate, description, category, effective_from, effective_to, is_active, metadata, created_at FROM tax_rates WHERE country_code = $1 AND tax_type = $2 ORDER BY effective_from DESC`, countryCode, taxType)
	}
	if err != nil {
		return nil, fmt.Errorf("list tax rates: %w", err)
	}
	defer rows.Close()

	rates := []*models.TaxRate{}
	for rows.Next() {
		var tr models.TaxRate
		if err := rows.Scan(&tr.ID, &tr.CountryCode, &tr.TaxType, &tr.Name, &tr.Rate, &tr.Description, &tr.Category, &tr.EffectiveFrom, &tr.EffectiveTo, &tr.IsActive, &tr.Metadata, &tr.CreatedAt); err != nil {
			return nil, fmt.Errorf("scan tax rate: %w", err)
		}
		rates = append(rates, &tr)
	}

	return rates, rows.Err()
}

func (r *TaxRepository) GetWHTMatrix(ctx context.Context, countryCode string) ([]models.WHTRateMatrix, error) {
	// Query WHT rates grouped by category
	query := `SELECT category, rate, description FROM tax_rates WHERE country_code = $1 AND tax_type = 'wht' AND is_active = true AND effective_from <= NOW() AND (effective_to IS NULL OR effective_to >= NOW())`

	rows, err := r.pool.Query(ctx, query, countryCode)
	if err != nil {
		return nil, fmt.Errorf("query wht matrix: %w", err)
	}
	defer rows.Close()

	matrix := []models.WHTRateMatrix{}
	for rows.Next() {
		var category string
		var rate decimal.Decimal
		var description string
		if err := rows.Scan(&category, &rate, &description); err != nil {
			return nil, fmt.Errorf("scan wht matrix: %w", err)
		}
		matrix = append(matrix, models.WHTRateMatrix{
			TransactionType:     category,
			ResidentCorporate:   rate,
			ResidentIndividual:  rate,
			NonResident:         rate,
		})
	}

	return matrix, rows.Err()
}

func (r *TaxRepository) GetPAYEBrackets(ctx context.Context, countryCode string, asOf time.Time) ([]models.PAYEBracket, error) {
	query := `SELECT metadata FROM tax_rates WHERE country_code = $1 AND tax_type = 'paye' AND effective_from <= $2 AND (effective_to IS NULL OR effective_to >= $2) AND is_active = true ORDER BY effective_from DESC LIMIT 1`

	var metadataJSON []byte
	err := r.pool.QueryRow(ctx, query, countryCode, asOf).Scan(&metadataJSON)
	if err != nil {
		return nil, fmt.Errorf("query paye brackets: %w", err)
	}

	var metadata struct {
		Brackets []models.PAYEBracket `json:"brackets"`
	}
	if err := json.Unmarshal(metadataJSON, &metadata); err != nil {
		return nil, fmt.Errorf("parse paye metadata: %w", err)
	}

	return metadata.Brackets, nil
}

// SeedNigerianTaxRates seeds the default Nigerian tax rates
func SeedNigerianTaxRates(pool *pgxpool.Pool) error {
	ctx := context.Background()

	rates := []struct {
		taxType       models.TaxType
		name          string
		rate          decimal.Decimal
		category      string
		description   string
		effectiveFrom string
		metadata      string
	}{
		{models.TaxTypeVAT, "VAT Standard", decimal.NewFromFloat(0.075), "standard", "VAT 7.5% on goods and services", "2024-01-01", ""},
		{models.TaxTypeVAT, "VAT Exempt", decimal.NewFromFloat(0), "exempt", "VAT exempt supplies", "2024-01-01", ""},
		{models.TaxTypeVAT, "VAT Zero", decimal.NewFromFloat(0), "zero", "Zero-rated supplies", "2024-01-01", ""},
		{models.TaxTypePension, "Pension Employee", decimal.NewFromFloat(0.10), "employee", "Employee pension contribution 10%", "2024-01-01", ""},
		{models.TaxTypePension, "Pension Employer", decimal.NewFromFloat(0.08), "employer", "Employer pension contribution 8%", "2024-01-01", ""},
		{models.TaxTypeNSITF, "NSITF", decimal.NewFromFloat(0.01), "employer", "NSITF 1%", "2024-01-01", ""},
		{models.TaxTypeITF, "ITF", decimal.NewFromFloat(0.01), "employer", "ITF 1%", "2024-01-01", ""},
		{models.TaxTypeNHF, "NHF", decimal.NewFromFloat(0.025), "employer", "NHF 2.5%", "2024-01-01", ""},
		{models.TaxTypeDevLevy, "Development Levy", decimal.NewFromFloat(0.04), "employer", "Development Levy 4% (NTA 2025)", "2026-01-01", ""},
		// WHT rates
		{models.TaxTypeWHT, "WHT - Dividends", decimal.NewFromFloat(0.10), "dividends", "WHT on dividends 10%", "2024-01-01", ""},
		{models.TaxTypeWHT, "WHT - Interest", decimal.NewFromFloat(0.10), "interest", "WHT on interest 10%", "2024-01-01", ""},
		{models.TaxTypeWHT, "WHT - Rent", decimal.NewFromFloat(0.10), "rent", "WHT on rent 10%", "2024-01-01", ""},
		{models.TaxTypeWHT, "WHT - Royalties", decimal.NewFromFloat(0.10), "royalties", "WHT on royalties 10%", "2024-01-01", ""},
		{models.TaxTypeWHT, "WHT - Contract", decimal.NewFromFloat(0.05), "contract", "WHT on contracts/consulting 5%", "2024-01-01", ""},
		{models.TaxTypeWHT, "WHT - Construction", decimal.NewFromFloat(0.05), "construction", "WHT on construction 5%", "2024-01-01", ""},
		{models.TaxTypeWHT, "WHT - Commission", decimal.NewFromFloat(0.10), "commission", "WHT on commission 10%", "2024-01-01", ""},
		{models.TaxTypeWHT, "WHT - Directors Fees", decimal.NewFromFloat(0.10), "directors", "WHT on directors fees 10%", "2024-01-01", ""},
		{models.TaxTypeWHT, "WHT - Technical Services", decimal.NewFromFloat(0.10), "technical", "WHT on technical services 10%", "2024-01-01", ""},
		// PAYE brackets (NTA 2025)
		{models.TaxTypePAYE, "PAYE - NTA 2025", decimal.NewFromFloat(0), "annual", "PAYE tax brackets per Nigeria Tax Act 2025", "2026-01-01", `{"brackets":[{"lower_bound":0,"upper_bound":300000,"rate":0},{"lower_bound":300001,"upper_bound":600000,"rate":0.075},{"lower_bound":600001,"upper_bound":1100000,"rate":0.11},{"lower_bound":1100001,"upper_bound":1600000,"rate":0.15},{"lower_bound":1600001,"upper_bound":3200000,"rate":0.19},{"lower_bound":3200001,"upper_bound":0,"rate":0.21}]}`},
	}

	for _, r := range rates {
		if r.metadata != "" {
			_, err := pool.Exec(ctx,
				`INSERT INTO tax_rates (id, country_code, tax_type, name, rate, description, category, effective_from, is_active, metadata, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,$9::jsonb,NOW()) ON CONFLICT (country_code, tax_type, category, effective_from) DO NOTHING`,
				uuid.New(), "NG", r.taxType, r.name, r.rate, r.description, r.category, r.effectiveFrom, r.metadata,
			)
			if err != nil {
				return fmt.Errorf("seed tax rate %s: %w", r.name, err)
			}
		} else {
			_, err := pool.Exec(ctx,
				`INSERT INTO tax_rates (id, country_code, tax_type, name, rate, description, category, effective_from, is_active, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,NOW()) ON CONFLICT (country_code, tax_type, category, effective_from) DO NOTHING`,
				uuid.New(), "NG", r.taxType, r.name, r.rate, r.description, r.category, r.effectiveFrom,
			)
			if err != nil {
				return fmt.Errorf("seed tax rate %s: %w", r.name, err)
			}
		}
	}

	return nil
}
