package db

import (
	"context"
	"fmt"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/shopspring/decimal"
)

type AccountRepository struct {
	pool *pgxpool.Pool
}

func NewAccountRepository(pool *pgxpool.Pool) *AccountRepository {
	return &AccountRepository{pool: pool}
}

func (r *AccountRepository) GetByID(ctx context.Context, id uuid.UUID) (*models.Account, error) {
	query := `SELECT id, tenant_id, code, name, description, account_type, parent_id, is_active, opening_balance, current_balance, currency, created_at, updated_at FROM accounts WHERE id = $1`

	row := r.pool.QueryRow(ctx, query, id)
	return scanAccount(row)
}

func (r *AccountRepository) GetByCode(ctx context.Context, tenantID uuid.UUID, code string) (*models.Account, error) {
	query := `SELECT id, tenant_id, code, name, description, account_type, parent_id, is_active, opening_balance, current_balance, currency, created_at, updated_at FROM accounts WHERE tenant_id = $1 AND code = $2`

	row := r.pool.QueryRow(ctx, query, tenantID, code)
	return scanAccount(row)
}

func (r *AccountRepository) List(ctx context.Context, tenantID uuid.UUID) ([]*models.Account, error) {
	query := `SELECT id, tenant_id, code, name, description, account_type, parent_id, is_active, opening_balance, current_balance, currency, created_at, updated_at FROM accounts WHERE tenant_id = $1 ORDER BY code`

	rows, err := r.pool.Query(ctx, query, tenantID)
	if err != nil {
		return nil, fmt.Errorf("query accounts: %w", err)
	}
	defer rows.Close()

	var accounts []*models.Account
	for rows.Next() {
		account, err := scanAccount(rows)
		if err != nil {
			return nil, err
		}
		accounts = append(accounts, account)
	}

	return accounts, rows.Err()
}

func (r *AccountRepository) Create(ctx context.Context, a *models.Account) error {
	query := `INSERT INTO accounts (id, tenant_id, code, name, description, account_type, parent_id, is_active, opening_balance, current_balance, currency, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`

	_, err := r.pool.Exec(ctx, query,
		a.ID, a.TenantID, a.Code, a.Name, a.Description, a.AccountType,
		a.ParentID, a.IsActive, a.OpeningBalance, a.CurrentBalance, a.Currency,
		a.CreatedAt, a.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("create account: %w", err)
	}
	return nil
}

func (r *AccountRepository) UpdateBalance(ctx context.Context, id uuid.UUID, delta decimal.Decimal) error {
	query := `UPDATE accounts SET current_balance = current_balance + $1, updated_at = $2 WHERE id = $3`
	_, err := r.pool.Exec(ctx, query, delta, time.Now().UTC(), id)
	if err != nil {
		return fmt.Errorf("update account balance: %w", err)
	}
	return nil
}

var DefaultTenantID = uuid.MustParse("00000000-0000-0000-0000-000000000001")

func SeedDefaultChartOfAccounts(pool *pgxpool.Pool) error {
	ctx := context.Background()

	var count int
	err := pool.QueryRow(ctx, `SELECT COUNT(*) FROM accounts WHERE tenant_id = $1`, DefaultTenantID).Scan(&count)
	if err != nil {
		return fmt.Errorf("check existing accounts: %w", err)
	}
	if count > 0 {
		return nil
	}

	accounts := []struct {
		code        string
		name        string
		accountType models.AccountType
		description string
	}{
		{"1000", "Cash", models.AccountTypeAsset, "Petty cash and cash on hand"},
		{"1010", "Bank Account - GTBank", models.AccountTypeAsset, "Guaranty Trust Bank current account"},
		{"1020", "Bank Account - Access Bank", models.AccountTypeAsset, "Access Bank current account"},
		{"1100", "Accounts Receivable", models.AccountTypeAsset, "Trade debtors"},
		{"1105", "WHT Receivable", models.AccountTypeAsset, "Withholding tax recoverable from FIRS"},
		{"1200", "Inventory - Parts", models.AccountTypeAsset, "Spare parts and consumables inventory"},
		{"1300", "Fixed Assets - Equipment", models.AccountTypeAsset, "Service equipment and tools"},
		{"1301", "Fixed Assets - Vehicles", models.AccountTypeAsset, "Service vehicles"},
		{"1302", "Fixed Assets - Computers", models.AccountTypeAsset, "Computer hardware and IT equipment"},
		{"1350", "Accum. Depreciation - Equipment", models.AccountTypeContraAsset, "Accumulated depreciation on equipment"},
		{"1351", "Accum. Depreciation - Vehicles", models.AccountTypeContraAsset, "Accumulated depreciation on vehicles"},
		{"1352", "Accum. Depreciation - Computers", models.AccountTypeContraAsset, "Accumulated depreciation on computers"},
		{"1400", "Prepaid Expenses", models.AccountTypeAsset, "Prepayments and advances"},
		{"2000", "Accounts Payable", models.AccountTypeLiability, "Trade creditors"},
		{"2100", "VAT Payable", models.AccountTypeLiability, "VAT collected, payable to FIRS"},
		{"2105", "WHT Payable", models.AccountTypeLiability, "WHT deducted, payable to FIRS"},
		{"2110", "PAYE Payable", models.AccountTypeLiability, "PAYE tax deducted, payable to FIRS"},
		{"2115", "Pension Payable", models.AccountTypeLiability, "Pension contributions payable to PenCom"},
		{"2120", "NSITF Payable", models.AccountTypeLiability, "NSITF contributions payable"},
		{"2125", "ITF Payable", models.AccountTypeLiability, "ITF contributions payable"},
		{"2130", "NHF Payable", models.AccountTypeLiability, "NHF contributions payable"},
		{"2135", "Dev. Levy Payable", models.AccountTypeLiability, "Development Levy payable to FIRS"},
		{"2200", "Deferred Revenue", models.AccountTypeLiability, "Unearned service contract revenue"},
		{"2300", "Accrued Expenses", models.AccountTypeLiability, "Accrued liabilities"},
		{"3000", "Share Capital", models.AccountTypeEquity, "Issued share capital"},
		{"3100", "Retained Earnings", models.AccountTypeEquity, "Accumulated retained earnings"},
		{"3200", "Current Year Earnings", models.AccountTypeEquity, "Current fiscal year profit/loss"},
		{"4000", "Service Revenue - Maintenance", models.AccountTypeRevenue, "Recurring maintenance contract revenue"},
		{"4010", "Service Revenue - Repairs", models.AccountTypeRevenue, "Ad-hoc repair and breakdown revenue"},
		{"4020", "Parts Revenue", models.AccountTypeRevenue, "Revenue from parts and materials sales"},
		{"4100", "Consultancy Revenue", models.AccountTypeRevenue, "FM consultancy and advisory revenue"},
		{"5000", "Cost of Goods Sold", models.AccountTypeExpense, "Direct cost of materials and parts"},
		{"5100", "Salaries & Wages", models.AccountTypeExpense, "Employee salaries and wages"},
		{"5110", "Pension Contribution - ER", models.AccountTypeExpense, "Employer pension contribution expense"},
		{"5115", "NSITF Contribution", models.AccountTypeExpense, "NSITF contribution expense"},
		{"5120", "ITF Contribution", models.AccountTypeExpense, "ITF contribution expense"},
		{"5125", "NHF Contribution", models.AccountTypeExpense, "NHF contribution expense"},
		{"5130", "Development Levy", models.AccountTypeExpense, "Development Levy expense"},
		{"5200", "Rent & Rates", models.AccountTypeExpense, "Office and facility rent"},
		{"5300", "Utilities", models.AccountTypeExpense, "Electricity, water, internet, etc."},
		{"5400", "Maintenance & Repairs", models.AccountTypeExpense, "Internal maintenance costs"},
		{"5500", "Depreciation Expense", models.AccountTypeExpense, "Depreciation charge for the period"},
		{"5600", "Professional Fees", models.AccountTypeExpense, "Legal, audit, and consulting fees"},
		{"5700", "Insurance", models.AccountTypeExpense, "Insurance premiums"},
		{"5800", "Transportation & Fuel", models.AccountTypeExpense, "Vehicle fuel and transportation costs"},
		{"5900", "Admin Expenses", models.AccountTypeExpense, "General administrative expenses"},
	}

	now := time.Now().UTC()
	for _, a := range accounts {
		_, err := pool.Exec(ctx,
			`INSERT INTO accounts (id, tenant_id, code, name, description, account_type, is_active, opening_balance, current_balance, currency, created_at, updated_at)
			 VALUES ($1,$2,$3,$4,$5,$6,true,0,0,'NGN',$7,$7) ON CONFLICT (tenant_id, code) DO NOTHING`,
			uuid.New(), DefaultTenantID, a.code, a.name, a.description, a.accountType, now,
		)
		if err != nil {
			return fmt.Errorf("seed account %s: %w", a.code, err)
		}
	}

	return nil
}

func scanAccount(row pgx.Row) (*models.Account, error) {
	var a models.Account
	err := row.Scan(
		&a.ID, &a.TenantID, &a.Code, &a.Name, &a.Description, &a.AccountType,
		&a.ParentID, &a.IsActive, &a.OpeningBalance, &a.CurrentBalance, &a.Currency,
		&a.CreatedAt, &a.UpdatedAt,
	)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, models.ErrAccountNotFound
		}
		return nil, fmt.Errorf("scan account: %w", err)
	}
	return &a, nil
}
