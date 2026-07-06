package db

import (
	"context"
	"fmt"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type TransmissionRepository struct {
	pool *pgxpool.Pool
}

func NewTransmissionRepository(pool *pgxpool.Pool) *TransmissionRepository {
	return &TransmissionRepository{pool: pool}
}

func (r *TransmissionRepository) Create(ctx context.Context, t *models.InvoiceTransmission) error {
	query := `INSERT INTO invoice_transmissions
		(id, tenant_id, invoice_id, invoice_number, irn, csid, status, authority,
		 attempt_count, max_attempts, last_response_code, last_response_body, last_error,
		 qr_code, signature, transmitted_at, next_retry_at, created_at, updated_at)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
		ON CONFLICT (invoice_id) DO UPDATE SET
			irn = EXCLUDED.irn,
			csid = EXCLUDED.csid,
			status = EXCLUDED.status,
			authority = EXCLUDED.authority,
			attempt_count = EXCLUDED.attempt_count,
			last_response_code = EXCLUDED.last_response_code,
			last_response_body = EXCLUDED.last_response_body,
			last_error = EXCLUDED.last_error,
			qr_code = EXCLUDED.qr_code,
			signature = EXCLUDED.signature,
			transmitted_at = EXCLUDED.transmitted_at,
			next_retry_at = EXCLUDED.next_retry_at,
			updated_at = NOW()`

	_, err := r.pool.Exec(ctx, query,
		t.ID, t.TenantID, t.InvoiceID, t.InvoiceNumber, t.IRN, t.CSID, t.Status, t.Authority,
		t.AttemptCount, t.MaxAttempts, t.LastResponseCode, t.LastResponseBody, t.LastError,
		t.QRCode, t.Signature, t.TransmittedAt, t.NextRetryAt, t.CreatedAt, t.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("insert transmission: %w", err)
	}
	return nil
}

func (r *TransmissionRepository) GetByID(ctx context.Context, id uuid.UUID) (*models.InvoiceTransmission, error) {
	query := `SELECT id, tenant_id, invoice_id, invoice_number, irn, csid, status, authority,
		attempt_count, max_attempts, last_response_code, last_response_body, last_error,
		qr_code, signature, transmitted_at, next_retry_at, created_at, updated_at
		FROM invoice_transmissions WHERE id = $1`

	row := r.pool.QueryRow(ctx, query, id)
	t := &models.InvoiceTransmission{}
	err := row.Scan(&t.ID, &t.TenantID, &t.InvoiceID, &t.InvoiceNumber, &t.IRN, &t.CSID, &t.Status, &t.Authority,
		&t.AttemptCount, &t.MaxAttempts, &t.LastResponseCode, &t.LastResponseBody, &t.LastError,
		&t.QRCode, &t.Signature, &t.TransmittedAt, &t.NextRetryAt, &t.CreatedAt, &t.UpdatedAt,
	)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("transmission not found")
		}
		return nil, fmt.Errorf("scan transmission: %w", err)
	}
	return t, nil
}

func (r *TransmissionRepository) GetByInvoiceID(ctx context.Context, invoiceID uuid.UUID) (*models.InvoiceTransmission, error) {
	query := `SELECT id, tenant_id, invoice_id, invoice_number, irn, csid, status, authority,
		attempt_count, max_attempts, last_response_code, last_response_body, last_error,
		qr_code, signature, transmitted_at, next_retry_at, created_at, updated_at
		FROM invoice_transmissions WHERE invoice_id = $1 ORDER BY created_at DESC LIMIT 1`

	row := r.pool.QueryRow(ctx, query, invoiceID)
	t := &models.InvoiceTransmission{}
	err := row.Scan(&t.ID, &t.TenantID, &t.InvoiceID, &t.InvoiceNumber, &t.IRN, &t.CSID, &t.Status, &t.Authority,
		&t.AttemptCount, &t.MaxAttempts, &t.LastResponseCode, &t.LastResponseBody, &t.LastError,
		&t.QRCode, &t.Signature, &t.TransmittedAt, &t.NextRetryAt, &t.CreatedAt, &t.UpdatedAt,
	)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("transmission not found for invoice")
		}
		return nil, fmt.Errorf("scan transmission: %w", err)
	}
	return t, nil
}

type TransmissionListOpts struct {
	TenantID    uuid.UUID
	Status      models.TransmissionStatus
	Authority   string
	FromDate    *time.Time
	ToDate      *time.Time
	Limit       int
	Offset      int
}

func (r *TransmissionRepository) List(ctx context.Context, opts TransmissionListOpts) ([]*models.InvoiceTransmission, error) {
	query := `SELECT id, tenant_id, invoice_id, invoice_number, irn, csid, status, authority,
		attempt_count, max_attempts, last_response_code, last_response_body, last_error,
		qr_code, signature, transmitted_at, next_retry_at, created_at, updated_at
		FROM invoice_transmissions WHERE tenant_id = $1`
	args := []interface{}{opts.TenantID}
	argIdx := 2

	if opts.Status != "" {
		query += fmt.Sprintf(" AND status = $%d", argIdx)
		args = append(args, opts.Status)
		argIdx++
	}
	if opts.Authority != "" {
		query += fmt.Sprintf(" AND authority = $%d", argIdx)
		args = append(args, opts.Authority)
		argIdx++
	}
	if opts.FromDate != nil {
		query += fmt.Sprintf(" AND created_at >= $%d", argIdx)
		args = append(args, *opts.FromDate)
		argIdx++
	}
	if opts.ToDate != nil {
		query += fmt.Sprintf(" AND created_at <= $%d", argIdx)
		args = append(args, *opts.ToDate)
		argIdx++
	}

	query += " ORDER BY created_at DESC"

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
		return nil, fmt.Errorf("query transmissions: %w", err)
	}
	defer rows.Close()

	var transmissions []*models.InvoiceTransmission
	for rows.Next() {
		t := &models.InvoiceTransmission{}
		if err := rows.Scan(&t.ID, &t.TenantID, &t.InvoiceID, &t.InvoiceNumber, &t.IRN, &t.CSID, &t.Status, &t.Authority,
			&t.AttemptCount, &t.MaxAttempts, &t.LastResponseCode, &t.LastResponseBody, &t.LastError,
			&t.QRCode, &t.Signature, &t.TransmittedAt, &t.NextRetryAt, &t.CreatedAt, &t.UpdatedAt); err != nil {
			return nil, fmt.Errorf("scan transmission: %w", err)
		}
		transmissions = append(transmissions, t)
	}

	return transmissions, rows.Err()
}
