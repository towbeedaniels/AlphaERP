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

type JournalRepository struct {
	pool *pgxpool.Pool
}

func NewJournalRepository(pool *pgxpool.Pool) *JournalRepository {
	return &JournalRepository{pool: pool}
}

func (r *JournalRepository) Create(ctx context.Context, entry *models.JournalEntry) error {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	entryQuery := `INSERT INTO journal_entries (id, tenant_id, transaction_id, reference, description, entry_date, status, source, created_by, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`

	_, err = tx.Exec(ctx, entryQuery,
		entry.ID, entry.TenantID, entry.TransactionID, entry.Reference, entry.Description,
		entry.EntryDate, entry.Status, entry.Source, entry.CreatedBy,
		entry.CreatedAt, entry.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("insert journal entry: %w", err)
	}

	lineQuery := `INSERT INTO journal_line_items (id, journal_entry_id, account_id, debit_amount, credit_amount, description, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)`

	for _, li := range entry.LineItems {
		_, err = tx.Exec(ctx, lineQuery,
			li.ID, li.JournalEntryID, li.AccountID, li.DebitAmount, li.CreditAmount,
			li.Description, li.CreatedAt,
		)
		if err != nil {
			return fmt.Errorf("insert line item: %w", err)
		}
	}

	if entry.Dimensions != nil {
		dimsQuery := `INSERT INTO journal_dimensions (journal_entry_id, site_id, client_id, cost_center_id, asset_id, project_id) VALUES ($1,$2,$3,$4,$5,$6)`
		_, err = tx.Exec(ctx, dimsQuery,
			entry.ID, entry.Dimensions.SiteID, entry.Dimensions.ClientID,
			entry.Dimensions.CostCenterID, entry.Dimensions.AssetID, entry.Dimensions.ProjectID,
		)
		if err != nil {
			return fmt.Errorf("insert dimensions: %w", err)
		}
	}

	return tx.Commit(ctx)
}

func (r *JournalRepository) GetByID(ctx context.Context, id uuid.UUID) (*models.JournalEntry, error) {
	query := `SELECT id, tenant_id, transaction_id, reference, description, entry_date, post_date, status, source, created_by, created_at, updated_at FROM journal_entries WHERE id = $1`

	row := r.pool.QueryRow(ctx, query, id)
	var entry models.JournalEntry
	err := row.Scan(
		&entry.ID, &entry.TenantID, &entry.TransactionID, &entry.Reference, &entry.Description,
		&entry.EntryDate, &entry.PostDate, &entry.Status, &entry.Source, &entry.CreatedBy,
		&entry.CreatedAt, &entry.UpdatedAt,
	)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("journal entry not found")
		}
		return nil, fmt.Errorf("scan journal entry: %w", err)
	}

	// Load line items
	lineQuery := `SELECT id, journal_entry_id, account_id, debit_amount, credit_amount, description, created_at FROM journal_line_items WHERE journal_entry_id = $1`
	rows, err := r.pool.Query(ctx, lineQuery, id)
	if err != nil {
		return nil, fmt.Errorf("query line items: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var li models.JournalLineItem
		if err := rows.Scan(&li.ID, &li.JournalEntryID, &li.AccountID, &li.DebitAmount, &li.CreditAmount, &li.Description, &li.CreatedAt); err != nil {
			return nil, fmt.Errorf("scan line item: %w", err)
		}
		entry.LineItems = append(entry.LineItems, li)
	}

	return &entry, rows.Err()
}

func (r *JournalRepository) List(ctx context.Context, tenantID uuid.UUID, opts models.JournalListOpts) ([]*models.JournalEntry, error) {
	query := `SELECT id, tenant_id, transaction_id, reference, description, entry_date, post_date, status, source, created_by, created_at, updated_at FROM journal_entries WHERE tenant_id = $1`
	args := []interface{}{tenantID}
	argIdx := 2

	if opts.FromDate != nil {
		query += fmt.Sprintf(" AND entry_date >= $%d", argIdx)
		args = append(args, *opts.FromDate)
		argIdx++
	}
	if opts.ToDate != nil {
		query += fmt.Sprintf(" AND entry_date <= $%d", argIdx)
		args = append(args, *opts.ToDate)
		argIdx++
	}
	if opts.Source != "" {
		query += fmt.Sprintf(" AND source = $%d", argIdx)
		args = append(args, opts.Source)
		argIdx++
	}
	if opts.Status != "" {
		query += fmt.Sprintf(" AND status = $%d", argIdx)
		args = append(args, opts.Status)
		argIdx++
	}

	query += " ORDER BY entry_date DESC"

	if opts.Limit > 0 {
		query += fmt.Sprintf(" LIMIT $%d", argIdx)
		args = append(args, opts.Limit)
		argIdx++
	}
	if opts.Offset > 0 {
		query += fmt.Sprintf(" OFFSET $%d", argIdx)
		args = append(args, opts.Offset)
	}

	rows, err := r.pool.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query journal entries: %w", err)
	}
	defer rows.Close()

	var entries []*models.JournalEntry
	for rows.Next() {
		var e models.JournalEntry
		if err := rows.Scan(&e.ID, &e.TenantID, &e.TransactionID, &e.Reference, &e.Description,
			&e.EntryDate, &e.PostDate, &e.Status, &e.Source, &e.CreatedBy, &e.CreatedAt, &e.UpdatedAt); err != nil {
			return nil, fmt.Errorf("scan entry: %w", err)
		}
		entries = append(entries, &e)
	}

	return entries, rows.Err()
}

func (r *JournalRepository) Post(ctx context.Context, id uuid.UUID) error {
	query := `UPDATE journal_entries SET status = 'posted', post_date = NOW(), updated_at = NOW() WHERE id = $1 AND status = 'draft'`
	tag, err := r.pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("post journal entry: %w", err)
	}
	if tag.RowsAffected() == 0 {
		return models.ErrJournalAlreadyPosted
	}
	return nil
}

func (r *JournalRepository) Reverse(ctx context.Context, id uuid.UUID, reversalEntry *models.JournalEntry) error {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	// Mark original as reversed
	_, err = tx.Exec(ctx, `UPDATE journal_entries SET status = 'reversed', updated_at = NOW() WHERE id = $1`, id)
	if err != nil {
		return fmt.Errorf("update original status: %w", err)
	}

	// Insert reversal entry
	_, err = tx.Exec(ctx,
		`INSERT INTO journal_entries (id, tenant_id, transaction_id, reference, description, entry_date, status, source, created_by, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
		reversalEntry.ID, reversalEntry.TenantID, reversalEntry.TransactionID, reversalEntry.Reference,
		reversalEntry.Description, reversalEntry.EntryDate, reversalEntry.Status, reversalEntry.Source,
		reversalEntry.CreatedBy, reversalEntry.CreatedAt, reversalEntry.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("insert reversal entry: %w", err)
	}

	// Insert reversal line items
	for _, li := range reversalEntry.LineItems {
		_, err = tx.Exec(ctx,
			`INSERT INTO journal_line_items (id, journal_entry_id, account_id, debit_amount, credit_amount, description, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
			li.ID, li.JournalEntryID, li.AccountID, li.DebitAmount, li.CreditAmount, li.Description, li.CreatedAt,
		)
		if err != nil {
			return fmt.Errorf("insert reversal line item: %w", err)
		}
	}

	return tx.Commit(ctx)
}

func (r *JournalRepository) GetBalance(ctx context.Context, accountID uuid.UUID, asOf time.Time) (decimal.Decimal, error) {
	query := `
		SELECT COALESCE(SUM(CASE WHEN jli.debit_amount > 0 THEN jli.debit_amount ELSE -jli.credit_amount END), 0)
		FROM journal_line_items jli
		JOIN journal_entries je ON jli.journal_entry_id = je.id
		WHERE jli.account_id = $1 AND je.status = 'posted' AND je.entry_date <= $2
	`

	var balance decimal.Decimal
	err := r.pool.QueryRow(ctx, query, accountID, asOf).Scan(&balance)
	if err != nil {
		return decimal.Zero, fmt.Errorf("get balance: %w", err)
	}

	return balance, nil
}
