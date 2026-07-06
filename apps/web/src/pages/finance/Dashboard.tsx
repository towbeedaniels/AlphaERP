import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, TrendingUp, FileText, Receipt, AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import InlineError from '../../components/InlineError';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import {
  getProfitLoss, listFinancialInvoices, listTransmissions, retryTransmission,
} from '../../api/financials';
import type { InvoiceListItem, InvoiceTransmission, ProfitLossReport } from '../../types';

function formatNaira(n: string | number | undefined): string {
  const num = Number(n || 0);
  return `₦${num.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

function formatDate(s?: string | null): string {
  if (!s) return '—';
  return new Date(s).toLocaleDateString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export default function FinanceDashboard() {
  const navigate = useNavigate();
  const [pl, setPL] = useState<ProfitLossReport | null>(null);
  const [invoices, setInvoices] = useState<InvoiceListItem[]>([]);
  const [transmissions, setTransmissions] = useState<InvoiceTransmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [plRes, invRes, trRes] = await Promise.all([
        getProfitLoss(),
        listFinancialInvoices({ limit: 5 }),
        listTransmissions({ limit: 10 }),
      ]);
      setPL(plRes);
      setInvoices(invRes.invoices);
      setTransmissions(trRes.transmissions);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e.message || 'Failed to load finance data';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const handleRetry = async (id: string) => {
    setRetrying(id);
    try {
      await retryTransmission(id);
      toast.success('Transmission retried');
      fetch();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Retry failed');
    } finally {
      setRetrying(null);
    }
  };

  const totalRevenue = Number(pl?.total_revenue || 0);
  const totalExpenses = Number(pl?.total_expenses || 0);
  const netProfit = Number(pl?.net_profit || 0);
  const grossProfit = Number(pl?.gross_profit || 0);
  const sentTransmissions = transmissions.filter(t => t.status === 'sent').length;
  const failedTransmissions = transmissions.filter(t => t.status === 'failed').length;
  const pendingInvoices = invoices.length;

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Finance Dashboard" description="Overview of invoicing, tax, and financial activity" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <CardSkeleton count={4} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance Dashboard"
        description="Overview of invoicing, tax authority transmissions, and financial activity"
        action={
          <div className="flex gap-2">
            <button
              onClick={() => navigate('/finance/invoices')}
              className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2"
            >
              <Receipt className="w-4 h-4" />
              View Invoices
            </button>
          </div>
        }
      />

      {error && <InlineError message={error} onRetry={fetch} />}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Revenue (last 30d)"
          value={formatNaira(totalRevenue)}
          icon={TrendingUp}
          color="green"
          loading={loading}
        />
        <StatCard
          label="Net Profit"
          value={formatNaira(netProfit)}
          icon={Wallet}
          color={netProfit >= 0 ? 'green' : 'red'}
          loading={loading}
        />
        <StatCard
          label="Gross Profit"
          value={formatNaira(grossProfit)}
          icon={FileText}
          color="blue"
          loading={loading}
        />
        <StatCard
          label="Expenses"
          value={formatNaira(totalExpenses)}
          icon={Wallet}
          color="amber"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => navigate('/finance/invoices')}
          className="bg-white rounded-xl border border-gray-200 p-5 hover:border-primary-300 hover:shadow-sm transition text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Total Invoices</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">{pendingInvoices}</div>
            </div>
            <Receipt className="w-8 h-8 text-primary-400" />
          </div>
          <div className="text-xs text-gray-500 mt-2">Click to view all invoices →</div>
        </button>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">FIRS Transmissions</div>
              <div className="text-2xl font-bold text-gray-900 mt-1 flex items-baseline gap-2">
                {sentTransmissions}
                {failedTransmissions > 0 && (
                  <span className="text-sm text-red-600 font-normal">
                    ({failedTransmissions} failed)
                  </span>
                )}
              </div>
            </div>
            {failedTransmissions > 0 ? (
              <AlertTriangle className="w-8 h-8 text-red-400" />
            ) : (
              <CheckCircle2 className="w-8 h-8 text-green-400" />
            )}
          </div>
          <div className="text-xs text-gray-500 mt-2">
            Authority: mock-firs (development)
          </div>
        </div>

        <button
          onClick={() => navigate('/finance/tax')}
          className="bg-white rounded-xl border border-gray-200 p-5 hover:border-primary-300 hover:shadow-sm transition text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Tax Center</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">NG</div>
            </div>
            <FileText className="w-8 h-8 text-amber-400" />
          </div>
          <div className="text-xs text-gray-500 mt-2">VAT 7.5% · WHT · PAYE NTA 2025 →</div>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">Recent Invoices</h3>
            <button onClick={() => navigate('/finance/invoices')} className="text-xs text-primary-600 hover:text-primary-700">
              View all →
            </button>
          </div>
          {invoices.length === 0 ? (
            <EmptyState
              title="No invoices yet"
              description="Invoices generated from completed work orders will appear here."
              icon={Receipt}
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {invoices.slice(0, 5).map(inv => (
                <div key={inv.id} className="px-5 py-3 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-mono text-sm text-gray-900">{inv.invoice_number}</div>
                      <div className="text-xs text-gray-500 mt-0.5 truncate max-w-xs">{inv.description}</div>
                    </div>
                    <TransmissionStatusBadge status={inv.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900">FIRS Transmission Log</h3>
          </div>
          {transmissions.length === 0 ? (
            <EmptyState
              title="No transmissions yet"
              description="Invoices transmitted to the tax authority will appear here."
              icon={CheckCircle2}
            />
          ) : (
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {transmissions.slice(0, 10).map(t => (
                <div key={t.id} className="px-5 py-3 hover:bg-gray-50">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-gray-900">{t.invoice_number}</span>
                        <TransmissionStatusBadge status={t.status} />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        IRN: <span className="font-mono">{t.irn.slice(0, 24)}…</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {t.authority} · attempt {t.attempt_count}/{t.max_attempts} · {formatDate(t.transmitted_at)}
                      </div>
                      {t.last_error && (
                        <div className="text-xs text-red-600 mt-1 truncate">⚠ {t.last_error}</div>
                      )}
                    </div>
                    {t.status === 'failed' && (
                      <button
                        onClick={() => handleRetry(t.id)}
                        disabled={retrying === t.id}
                        className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-800 px-2 py-1 rounded font-medium disabled:opacity-50"
                      >
                        {retrying === t.id ? 'Retrying…' : 'Retry'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label, value, icon: Icon, color, loading,
}: {
  label: string; value: string; icon: any; color: 'green' | 'red' | 'blue' | 'amber';
  loading?: boolean;
}) {
  const colors = {
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-gray-500 uppercase tracking-wide">{label}</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{loading ? '—' : value}</div>
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

function TransmissionStatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; text: string; icon: any }> = {
    sent: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle2 },
    pending: { bg: 'bg-amber-100', text: 'text-amber-700', icon: Clock },
    failed: { bg: 'bg-red-100', text: 'text-red-700', icon: XCircle },
    retrying: { bg: 'bg-blue-100', text: 'text-blue-700', icon: Clock },
    cancelled: { bg: 'bg-gray-100', text: 'text-gray-700', icon: XCircle },
  };
  const s = styles[status] || styles.pending;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${s.bg} ${s.text}`}>
      <Icon className="w-3 h-3" />
      {status}
    </span>
  );
}
