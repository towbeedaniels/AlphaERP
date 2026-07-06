package core

import (
	"context"
	"fmt"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type AccountBalance struct {
	AccountID      uuid.UUID       `json:"account_id"`
	AccountCode    string          `json:"account_code"`
	AccountName    string          `json:"account_name"`
	AccountType    models.AccountType `json:"account_type"`
	OpeningBalance decimal.Decimal `json:"opening_balance"`
	DebitTotal     decimal.Decimal `json:"debit_total"`
	CreditTotal    decimal.Decimal `json:"credit_total"`
	ClosingBalance decimal.Decimal `json:"closing_balance"`
}

type TrialBalanceReport struct {
	AsOfDate      time.Time         `json:"as_of_date"`
	Accounts      []AccountBalance  `json:"accounts"`
	TotalDebit    decimal.Decimal   `json:"total_debit"`
	TotalCredit   decimal.Decimal   `json:"total_credit"`
}

type ProfitLossItem struct {
	AccountCode string          `json:"account_code"`
	AccountName string          `json:"account_name"`
	Amount      decimal.Decimal `json:"amount"`
}

type ProfitLossReport struct {
	FromDate      time.Time         `json:"from_date"`
	ToDate        time.Time         `json:"to_date"`
	Revenue       []ProfitLossItem  `json:"revenue"`
	TotalRevenue  decimal.Decimal   `json:"total_revenue"`
	COGS          []ProfitLossItem  `json:"cogs"`
	TotalCOGS     decimal.Decimal   `json:"total_cogs"`
	GrossProfit   decimal.Decimal   `json:"gross_profit"`
	Expenses      []ProfitLossItem  `json:"expenses"`
	TotalExpenses decimal.Decimal   `json:"total_expenses"`
	NetProfit     decimal.Decimal   `json:"net_profit"`
}

type BalanceSheetItem struct {
	AccountCode string          `json:"account_code"`
	AccountName string          `json:"account_name"`
	Amount      decimal.Decimal `json:"amount"`
}

type BalanceSheetReport struct {
	AsOfDate        time.Time          `json:"as_of_date"`
	Assets          []BalanceSheetItem `json:"assets"`
	TotalAssets     decimal.Decimal    `json:"total_assets"`
	Liabilities     []BalanceSheetItem `json:"liabilities"`
	TotalLiabilities decimal.Decimal   `json:"total_liabilities"`
	Equity          []BalanceSheetItem `json:"equity"`
	TotalEquity     decimal.Decimal    `json:"total_equity"`
	TotalLiabilityEquity decimal.Decimal `json:"total_liability_equity"`
}

type ReportingEngine struct {
	engine *Engine
}

func NewReportingEngine(engine *Engine) *ReportingEngine {
	return &ReportingEngine{engine: engine}
}

func (r *ReportingEngine) TrialBalance(ctx context.Context, tenantID uuid.UUID, asOf time.Time) (*TrialBalanceReport, error) {
	accounts, err := r.engine.accounts.List(ctx, tenantID)
	if err != nil {
		return nil, fmt.Errorf("list accounts: %w", err)
	}

	report := &TrialBalanceReport{
		AsOfDate: asOf,
		Accounts: make([]AccountBalance, 0, len(accounts)),
	}

	totalDebit := decimal.Zero
	totalCredit := decimal.Zero

	for _, acc := range accounts {
		balance, err := r.engine.GetAccountBalance(ctx, acc.ID, asOf)
		if err != nil {
			return nil, fmt.Errorf("get balance for account %s: %w", acc.Code, err)
		}

		debitTotal := decimal.Zero
		creditTotal := decimal.Zero

		switch acc.AccountType.NormalBalance() {
		case models.NormalBalanceDebit:
			if balance.IsPositive() {
				debitTotal = balance
				totalDebit = totalDebit.Add(balance)
			} else {
				creditTotal = balance.Abs()
				totalCredit = totalCredit.Add(balance.Abs())
			}
		case models.NormalBalanceCredit:
			if balance.IsPositive() {
				creditTotal = balance
				totalCredit = totalCredit.Add(balance)
			} else {
				debitTotal = balance.Abs()
				totalDebit = totalDebit.Add(balance.Abs())
			}
		}

		closingBalance := balance.Add(acc.OpeningBalance)

		report.Accounts = append(report.Accounts, AccountBalance{
			AccountID:      acc.ID,
			AccountCode:    acc.Code,
			AccountName:    acc.Name,
			AccountType:    acc.AccountType,
			OpeningBalance: acc.OpeningBalance,
			DebitTotal:     debitTotal,
			CreditTotal:    creditTotal,
			ClosingBalance: closingBalance,
		})
	}

	report.TotalDebit = totalDebit
	report.TotalCredit = totalCredit

	return report, nil
}

func (r *ReportingEngine) ProfitLoss(ctx context.Context, tenantID uuid.UUID, from, to time.Time) (*ProfitLossReport, error) {
	accounts, err := r.engine.accounts.List(ctx, tenantID)
	if err != nil {
		return nil, fmt.Errorf("list accounts: %w", err)
	}

	report := &ProfitLossReport{
		FromDate:  from,
		ToDate:    to,
		Revenue:   make([]ProfitLossItem, 0),
		COGS:      make([]ProfitLossItem, 0),
		Expenses:  make([]ProfitLossItem, 0),
	}

	totalRevenue := decimal.Zero
	totalCOGS := decimal.Zero
	totalExpenses := decimal.Zero

	for _, acc := range accounts {
		balance, err := r.engine.GetAccountBalance(ctx, acc.ID, to)
		if err != nil {
			return nil, fmt.Errorf("get balance: %w", err)
		}

		openingBalance, err := r.engine.GetAccountBalance(ctx, acc.ID, from)
		if err != nil {
			return nil, fmt.Errorf("get opening balance: %w", err)
		}

		periodBalance := balance.Sub(openingBalance)

		if periodBalance.IsZero() {
			continue
		}

		switch acc.AccountType {
		case models.AccountTypeRevenue:
			totalRevenue = totalRevenue.Add(periodBalance)
			report.Revenue = append(report.Revenue, ProfitLossItem{
				AccountCode: acc.Code, AccountName: acc.Name, Amount: periodBalance,
			})
		case models.AccountTypeExpense:
			if isCOGS(acc.Code) {
				totalCOGS = totalCOGS.Add(periodBalance)
				report.COGS = append(report.COGS, ProfitLossItem{
					AccountCode: acc.Code, AccountName: acc.Name, Amount: periodBalance,
				})
			} else {
				totalExpenses = totalExpenses.Add(periodBalance)
				report.Expenses = append(report.Expenses, ProfitLossItem{
					AccountCode: acc.Code, AccountName: acc.Name, Amount: periodBalance,
				})
			}
		}
	}

	report.TotalRevenue = totalRevenue
	report.TotalCOGS = totalCOGS
	report.GrossProfit = totalRevenue.Sub(totalCOGS)
	report.TotalExpenses = totalExpenses
	report.NetProfit = report.GrossProfit.Sub(totalExpenses)

	return report, nil
}

func (r *ReportingEngine) BalanceSheet(ctx context.Context, tenantID uuid.UUID, asOf time.Time) (*BalanceSheetReport, error) {
	accounts, err := r.engine.accounts.List(ctx, tenantID)
	if err != nil {
		return nil, fmt.Errorf("list accounts: %w", err)
	}

	report := &BalanceSheetReport{
		AsOfDate:    asOf,
		Assets:      make([]BalanceSheetItem, 0),
		Liabilities: make([]BalanceSheetItem, 0),
		Equity:      make([]BalanceSheetItem, 0),
	}

	totalAssets := decimal.Zero
	totalLiabilities := decimal.Zero
	totalEquity := decimal.Zero

	for _, acc := range accounts {
		balance, err := r.engine.GetAccountBalance(ctx, acc.ID, asOf)
		if err != nil {
			return nil, fmt.Errorf("get balance: %w", err)
		}

		closingBalance := balance.Add(acc.OpeningBalance)
		if closingBalance.IsZero() {
			continue
		}

		switch acc.AccountType {
		case models.AccountTypeAsset, models.AccountTypeContraAsset:
			totalAssets = totalAssets.Add(closingBalance)
			report.Assets = append(report.Assets, BalanceSheetItem{
				AccountCode: acc.Code, AccountName: acc.Name, Amount: closingBalance,
			})
		case models.AccountTypeLiability, models.AccountTypeContraLiability:
			totalLiabilities = totalLiabilities.Add(closingBalance)
			report.Liabilities = append(report.Liabilities, BalanceSheetItem{
				AccountCode: acc.Code, AccountName: acc.Name, Amount: closingBalance,
			})
		case models.AccountTypeEquity:
			totalEquity = totalEquity.Add(closingBalance)
			report.Equity = append(report.Equity, BalanceSheetItem{
				AccountCode: acc.Code, AccountName: acc.Name, Amount: closingBalance,
			})
		case models.AccountTypeRevenue:
			totalEquity = totalEquity.Add(closingBalance)
			report.Equity = append(report.Equity, BalanceSheetItem{
				AccountCode: acc.Code, AccountName: acc.Name, Amount: closingBalance,
			})
		case models.AccountTypeExpense:
			totalEquity = totalEquity.Sub(closingBalance)
			report.Equity = append(report.Equity, BalanceSheetItem{
				AccountCode: acc.Code, AccountName: acc.Name, Amount: closingBalance.Neg(),
			})
		}
	}

	report.TotalAssets = totalAssets
	report.TotalLiabilities = totalLiabilities
	report.TotalEquity = totalEquity
	report.TotalLiabilityEquity = totalLiabilities.Add(totalEquity)

	return report, nil
}

// isCOGS checks if an account code is a cost of goods sold account
func isCOGS(code string) bool {
	// Standard accounting: 5xxxx = COGS, 6xxxx = Operating Expenses
	return len(code) >= 1 && code[0] == '5'
}
