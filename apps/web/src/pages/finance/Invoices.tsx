import { useEffect, useState, useCallback, useMemo } from 'react';
import { Receipt, Search, RefreshCcw, CheckCircle2, Clock, XCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import InlineError from '../../components/InlineError';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import Pagination from '../../components/Pagination';
import { listFinancialInvoices, retryTransmission } from '../../api/financials';
import type { InvoiceListItem, InvoiceTransmission } from '../../types';

function formatNaira(n?: string | number): string {
  return `₦${Number(n || 0).toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

function formatDate(s?: string | null): string {
  if (!s) return '—';
  return new Date(s).toLocaleDateString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  sent: { bg: 'bg-green-100', text: 'text-green-700', label: 'Sent to FIRS' },
  pending: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Pending' },
  failed: { bg: 'bg-red-100', text: 'text-red-700', label: 'Failed' },
  retrying: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Retrying' },
  cancelled: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Cancelled' },
};

export default function Invoices() {
  const [invoices, setInvoices] = useState<InvoiceListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<InvoiceListItem | null>(null);
  const [retrying, setRetrying] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const r = await listFinancialInvoices({ limit: 100 });
      setInvoices(r.invoices);
      setTotal(r.total);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e.message || 'Failed to load invoices';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const filtered = useMemo(() => {
    return invoices.filter(inv => {
      if (statusFilter && inv.status !== statusFilter) return false;
      if (search) {
        const s = search.toLowerCase();
        return (
          inv.invoice_number.toLowerCase().includes(s) ||
          (inv.irn || '').toLowerCase().includes(s) ||
          (inv.description || '').toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [invoices, search, statusFilter]);

  const handleRetry = async (inv: InvoiceListItem) => {
    setRetrying(inv.id);
    try {
      // Find transmission ID by invoice ID
      const transmissionsRes = await import('../../api/financials').then(m => m.listTransmissions({ limit: 100 }));
      const tr = transmissionsRes.transmissions.find(t => t.invoice_id === inv.id);
      if (!tr) {
        toast.error('No transmission record found for this invoice');
        return;
      }
      await retryTransmission(tr.id);
      toast.success(`Retrying transmission for ${inv.invoice_number}`);
      fetch();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Retry failed');
    } finally {
      setRetrying(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="All invoices generated and transmitted to FIRS"
        action={
          <button
            onClick={fetch}
            className="bg-white border border-gray-300 hover:bg-gray-50 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2"
          >
            <RefreshCcw className="w-4 h-4" />
            Refresh
          </button>
        }
      />

      {error && <InlineError message={error} onRetry={fetch} />}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryStat label="Total Invoices" value={total} color="blue" icon={Receipt} />
        <SummaryStat
          label="Sent to FIRS"
          value={invoices.filter(i => i.status === 'sent').length}
          color="green"
          icon={CheckCircle2}
        />
        <SummaryStat
          label="Failed"
          value={invoices.filter(i => i.status === 'failed').length}
          color="red"
          icon={XCircle}
        />
        <SummaryStat
          label="Total Value"
          value={formatNaira(invoices.reduce((acc, i) => acc + Number(i.gross_amount || 0), 0))}
          color="amber"
          icon={Receipt}
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-200 flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search by invoice number, IRN, or description…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm w-72 focus:ring-2 focus:ring-primary-500 outline-none"
          />
          <div className="flex items-center gap-2 ml-auto">
            <label className="text-xs text-gray-500">Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-2 py-1.5"
            >
              <option value="">All</option>
              <option value="sent">Sent</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="retrying">Retrying</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={7} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No invoices found"
            description={
              invoices.length === 0
                ? 'Invoices will appear here once work orders are completed and processed.'
                : 'Try adjusting your search or filters.'
            }
            icon={Receipt}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Invoice #</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">IRN</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Authority</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Transmitted</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(inv => {
                  const ss = STATUS_STYLES[inv.status] || STATUS_STYLES.pending;
                  return (
                    <tr key={inv.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelected(inv)}>
                      <td className="px-4 py-3 font-mono text-sm text-gray-900">{inv.invoice_number}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate">{inv.description || '—'}</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900 font-medium">
                        {formatNaira(inv.gross_amount)}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-gray-600">
                        {inv.irn ? `${inv.irn.slice(0, 16)}…` : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-medium">
                          {inv.authority}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${ss.bg} ${ss.text}`}>
                          {inv.status === 'sent' && <CheckCircle2 className="w-3 h-3" />}
                          {inv.status === 'failed' && <AlertTriangle className="w-3 h-3" />}
                          {(inv.status === 'pending' || inv.status === 'retrying') && <Clock className="w-3 h-3" />}
                          {ss.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">{formatDate(inv.transmitted_at)}</td>
                      <td className="px-4 py-3 text-right">
                        {inv.status === 'failed' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleRetry(inv); }}
                            disabled={retrying === inv.id}
                            className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-800 px-2 py-1 rounded font-medium disabled:opacity-50"
                          >
                            {retrying === inv.id ? 'Retrying…' : 'Retry'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <Pagination page={page} limit={limit} total={filtered.length} onChange={setPage} />
        )}
      </div>

      {selected && <InvoiceDetailModal invoice={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function SummaryStat({ label, value, color, icon: Icon }: { label: string; value: any; color: string; icon: any }) {
  const colors: Record<string, string> = {
    green: 'text-green-600 bg-green-50',
    red: 'text-red-600 bg-red-50',
    blue: 'text-blue-600 bg-blue-50',
    amber: 'text-amber-600 bg-amber-50',
  };
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-gray-500 uppercase tracking-wide">{label}</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{value}</div>
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

function InvoiceDetailModal({ invoice, onClose }: { invoice: InvoiceListItem; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{invoice.invoice_number}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{invoice.description}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>

        <div className="p-6 space-y-4">
          <DetailRow label="Invoice ID" value={invoice.id} mono />
          <DetailRow label="Invoice Number" value={invoice.invoice_number} mono />
          <DetailRow label="IRN (FIRS)" value={invoice.irn || '—'} mono />
          <DetailRow label="CSID" value={invoice.csid || '—'} mono />
          <DetailRow label="Authority" value={invoice.authority} />
          <DetailRow label="Status" value={invoice.status} />
          <DetailRow label="Amount (Gross)" value={formatNaira(invoice.gross_amount)} />
          <DetailRow label="VAT (7.5%)" value={formatNaira(invoice.vat_amount)} />
          <DetailRow label="Entry Date" value={formatDate(invoice.entry_date)} />
          <DetailRow label="Transmitted At" value={formatDate(invoice.transmitted_at)} />
          <DetailRow label="Attempts" value={`${invoice.attempt_count}`} />
          {invoice.last_error && <DetailRow label="Last Error" value={invoice.last_error} danger />}

          {invoice.qr_code && (
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">QR Code (base64)</div>
              <div className="text-xs font-mono bg-gray-50 rounded-lg p-3 break-all">{invoice.qr_code}</div>
            </div>
          )}
          {invoice.signature && (
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Digital Signature</div>
              <div className="text-xs font-mono bg-gray-50 rounded-lg p-3 break-all">{invoice.signature}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value, mono, danger }: { label: string; value: string; mono?: boolean; danger?: boolean }) {
  return (
    <div className="flex items-start justify-between border-b border-gray-100 pb-2">
      <div className="text-sm text-gray-500">{label}</div>
      <div className={`text-sm text-right max-w-md break-words ${mono ? 'font-mono' : ''} ${danger ? 'text-red-600' : 'text-gray-900'}`}>
        {value}
      </div>
    </div>
  );
}
