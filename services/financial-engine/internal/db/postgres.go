package db

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type Config struct {
	Host     string
	Port     string
	Database string
	User     string
	Password string
}

func ConnectPool(cfg Config) (*pgxpool.Pool, error) {
	dsn := fmt.Sprintf(
		"postgres://%s:%s@%s:%s/%s?sslmode=disable&pool_max_conns=25",
		cfg.User, cfg.Password, cfg.Host, cfg.Port, cfg.Database,
	)

	poolCfg, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		return nil, fmt.Errorf("failed to parse pool config: %w", err)
	}

	poolCfg.MaxConns = 25
	poolCfg.MinConns = 5
	poolCfg.MaxConnLifetime = 30 * time.Minute
	poolCfg.MaxConnIdleTime = 5 * time.Minute

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	pool, err := pgxpool.NewWithConfig(ctx, poolCfg)
	if err != nil {
		return nil, fmt.Errorf("failed to create connection pool: %w", err)
	}

	if err := pool.Ping(ctx); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	return pool, nil
}

func RunMigrations(pool *pgxpool.Pool) error {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	migrations := []string{
		createAccountsTable,
		createJournalEntriesTable,
		createJournalLineItemsTable,
		createTaxRatesTable,
		createDimensionsTable,
		createAuditLogsTable,
		createInvoiceTransmissionsTable,
	}

	for _, m := range migrations {
		if _, err := pool.Exec(ctx, m); err != nil {
			return fmt.Errorf("migration failed: %w", err)
		}
	}

	return nil
}

const createAccountsTable = `
CREATE TABLE IF NOT EXISTS accounts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    code            VARCHAR(20) NOT NULL,
    name            VARCHAR(200) NOT NULL,
    description     TEXT NOT NULL DEFAULT '',
    account_type    VARCHAR(20) NOT NULL CHECK (account_type IN ('asset','liability','equity','revenue','expense','contra_asset','contra_liability')),
    parent_id       UUID REFERENCES accounts(id),
    is_active       BOOLEAN NOT NULL DEFAULT true,
    opening_balance DECIMAL(20,2) NOT NULL DEFAULT 0,
    current_balance DECIMAL(20,2) NOT NULL DEFAULT 0,
    currency        CHAR(3) NOT NULL DEFAULT 'NGN',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(tenant_id, code)
);

CREATE INDEX IF NOT EXISTS idx_accounts_tenant ON accounts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_accounts_parent ON accounts(parent_id);
CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(account_type);
`

const createJournalEntriesTable = `
CREATE TABLE IF NOT EXISTS journal_entries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    transaction_id  UUID NOT NULL,
    reference       VARCHAR(100) NOT NULL,
    description     TEXT NOT NULL DEFAULT '',
    entry_date      DATE NOT NULL,
    post_date       TIMESTAMPTZ,
    status          VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','posted','reversed','void')),
    source          VARCHAR(50) NOT NULL,
    created_by      UUID NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_journal_entries_tenant ON journal_entries(tenant_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_status ON journal_entries(status);
CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_journal_entries_source ON journal_entries(source);
CREATE INDEX IF NOT EXISTS idx_journal_entries_ref ON journal_entries(reference);
`

const createJournalLineItemsTable = `
CREATE TABLE IF NOT EXISTS journal_line_items (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    journal_entry_id UUID NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
    account_id      UUID NOT NULL REFERENCES accounts(id),
    debit_amount    DECIMAL(20,2) NOT NULL DEFAULT 0 CHECK (debit_amount >= 0),
    credit_amount   DECIMAL(20,2) NOT NULL DEFAULT 0 CHECK (credit_amount >= 0),
    description     TEXT NOT NULL DEFAULT '',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_journal_lines_entry ON journal_line_items(journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_account ON journal_line_items(account_id);

CREATE OR REPLACE FUNCTION check_line_item_side()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.debit_amount > 0 AND NEW.credit_amount > 0 THEN
        RAISE EXCEPTION 'Line item cannot have both debit and credit amounts';
    END IF;
    IF NEW.debit_amount = 0 AND NEW.credit_amount = 0 THEN
        RAISE EXCEPTION 'Line item must have a debit or credit amount';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_line_item_side ON journal_line_items;
CREATE TRIGGER trg_check_line_item_side
    BEFORE INSERT OR UPDATE ON journal_line_items
    FOR EACH ROW EXECUTE FUNCTION check_line_item_side();
`

const createTaxRatesTable = `
CREATE TABLE IF NOT EXISTS tax_rates (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    country_code    CHAR(2) NOT NULL,
    tax_type        VARCHAR(20) NOT NULL CHECK (tax_type IN ('vat','wht','paye','pension','nsitf','itf','nhf','development_levy','cit')),
    name            VARCHAR(100) NOT NULL,
    rate            DECIMAL(10,4) NOT NULL,
    description     TEXT NOT NULL DEFAULT '',
    category        VARCHAR(50) NOT NULL DEFAULT '',
    effective_from  DATE NOT NULL,
    effective_to    DATE,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_tax_rates_unique ON tax_rates(country_code, tax_type, category, effective_from);
CREATE INDEX IF NOT EXISTS idx_tax_rates_country ON tax_rates(country_code);
CREATE INDEX IF NOT EXISTS idx_tax_rates_type ON tax_rates(tax_type);
CREATE INDEX IF NOT EXISTS idx_tax_rates_effective ON tax_rates(effective_from, effective_to);
`

const createDimensionsTable = `
CREATE TABLE IF NOT EXISTS journal_dimensions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    journal_entry_id UUID NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
    site_id         UUID,
    client_id       UUID,
    cost_center_id  UUID,
    asset_id        UUID,
    project_id      UUID
);

CREATE INDEX IF NOT EXISTS idx_journal_dims_entry ON journal_dimensions(journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_dims_site ON journal_dimensions(site_id);
CREATE INDEX IF NOT EXISTS idx_journal_dims_client ON journal_dimensions(client_id);
CREATE INDEX IF NOT EXISTS idx_journal_dims_cost_center ON journal_dimensions(cost_center_id);
CREATE INDEX IF NOT EXISTS idx_journal_dims_asset ON journal_dimensions(asset_id);
`

const createAuditLogsTable = `
CREATE TABLE IF NOT EXISTS audit_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    table_name      VARCHAR(100) NOT NULL,
    record_id       UUID NOT NULL,
    action          VARCHAR(20) NOT NULL CHECK (action IN ('INSERT','UPDATE','DELETE')),
    old_values      JSONB DEFAULT '{}',
    new_values      JSONB DEFAULT '{}',
    changed_by      UUID NOT NULL,
    ip_address      INET,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant ON audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table ON audit_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_record ON audit_logs(record_id);

CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs(tenant_id, table_name, record_id, action, new_values, changed_by)
        VALUES (NEW.tenant_id, TG_TABLE_NAME, NEW.id, 'INSERT', row_to_json(NEW)::jsonb, NEW.updated_by);
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs(tenant_id, table_name, record_id, action, old_values, new_values, changed_by)
        VALUES (NEW.tenant_id, TG_TABLE_NAME, NEW.id, 'UPDATE', row_to_json(OLD)::jsonb, row_to_json(NEW)::jsonb, NEW.updated_by);
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs(tenant_id, table_name, record_id, action, old_values, changed_by)
        VALUES (OLD.tenant_id, TG_TABLE_NAME, OLD.id, 'DELETE', row_to_json(OLD)::jsonb, NEW.updated_by);
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql;
`

const createInvoiceTransmissionsTable = `
CREATE TABLE IF NOT EXISTS invoice_transmissions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL,
    invoice_id          UUID NOT NULL,
    invoice_number      VARCHAR(100) NOT NULL,
    irn                 VARCHAR(64) NOT NULL,
    csid                VARCHAR(100) NOT NULL DEFAULT '',
    status              VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','failed','retrying','cancelled')),
    authority           VARCHAR(50) NOT NULL DEFAULT 'mock-firs',
    attempt_count       INT NOT NULL DEFAULT 1,
    max_attempts        INT NOT NULL DEFAULT 3,
    last_response_code  INT,
    last_response_body  TEXT DEFAULT '',
    last_error          TEXT DEFAULT '',
    qr_code             TEXT DEFAULT '',
    signature           TEXT DEFAULT '',
    transmitted_at      TIMESTAMPTZ,
    next_retry_at       TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(invoice_id)
);

CREATE INDEX IF NOT EXISTS idx_invoice_transmissions_tenant ON invoice_transmissions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_invoice_transmissions_invoice ON invoice_transmissions(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_transmissions_status ON invoice_transmissions(status);
CREATE INDEX IF NOT EXISTS idx_invoice_transmissions_irn ON invoice_transmissions(irn);
CREATE INDEX IF NOT EXISTS idx_invoice_transmissions_authority ON invoice_transmissions(authority);
`
