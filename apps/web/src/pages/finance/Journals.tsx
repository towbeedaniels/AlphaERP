import { useEffect, useState, useCallback, useMemo } from 'react';
import { BookOpen, RefreshCcw, Eye } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import InlineError from '../../components/InlineError';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import Pagination from '../../components/Pagination';
import { listJournalEntries, getJournalEntry } from '../../api/journals';
import type { JournalEntry, JournalListResponse, JournalStatus } from '../../types';

function formatNaira(n: string | number): string {
  return `₦${Number(n || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 })}`;
}

function formatDate(s?: string | null): string {
  if (!s) return '—';
  return new Date(s).toLocaleDateString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

const STATUS_STYLES: Record<JournalStatus, { bg: string; text: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-700' },
  posted: { bg: 'bg-green-100', text: 'text-green-700' },
  reversed: { bg: 'bg-red-100', text: 'text-red-700' },
  void: { bg: 'bg-red-100', text: 'text-red-700' },
};

const SOURCE_STYLES: Record<string, string> = {
  work_order_invoice: 'bg-blue-100 text-blue-700',
  work_order_cogs: 'bg-purple-100 text-purple-700',
  work_order_wht: 'bg-amber-100 text-amber-700',
  reversal: 'bg-red-100 text-red-700',
  manual: 'bg-gray-100 text-gray-700',
};

export default function Journals() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(25);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<JournalEntry | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const r: JournalListResponse = await listJournalEntries({ limit: 200 });
      setEntries(r.entries);
      setTotal(r.total);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e.message || 'Failed to load journal entries';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const filtered = useMemo(() => {
    return entries.filter(e => {
      if (statusFilter && e.status !== statusFilter) return false;
      if (sourceFilter && e.source !== sourceFilter) return false;
      if (search) {
        const s = search.toLowerCase();
        return (
          e.reference.toLowerCase().includes(s) ||
          e.description.toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [entries, search, statusFilter, sourceFilter]);

  const paginated = filtered.slice((page - 1) * limit, page * limit);

  const sources = useMemo(() => {
    return Array.from(new Set(entries.map(e => e.source))).sort();
  }, [entries]);

  const openDetail = async (entry: JournalEntry) => {
    setSelected(entry);
    setLoadingDetail(true);
    try {
      const full = await getJournalEntry(entry.id);
      setSelected(full);
    } catch (e: any) {
      toast.error('Failed to load entry details');
    } finally {
      setLoadingDetail(false);
    }
  };

  const totalDebits = (entry: JournalEntry): number => {
    if (!entry.line_items) return 0;
    return entry.line_items.reduce((acc, li) => acc + Number(li.debit_amount || 0), 0);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Journal Entries"
        description="Double-entry journal: posted entries, reversals, and audit trail"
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
        <SummaryCard label="Total Entries" value={total} color="blue" />
        <SummaryCard label="Posted" value={entries.filter(e => e.status === 'posted').length} color="green" />
        <SummaryCard label="Reversed" value={entries.filter(e => e.status === 'reversed').length} color="red" />
        <SummaryCard
          label="Total Posted (Dr)"
          value={formatNaira(entries.filter(e => e.status === 'posted').reduce((acc, e) => acc + totalDebits(e), 0))}
          color="amber"
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-200 flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search by reference or description…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm w-72 focus:ring-2 focus:ring-primary-500 outline-none"
          />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-2 py-1.5"
          >
            <option value="">All statuses</option>
            <option value="posted">Posted</option>
            <option value="draft">Draft</option>
            <option value="reversed">Reversed</option>
            <option value="void">Void</option>
          </select>
          <select
            value={sourceFilter}
            onChange={e => setSourceFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-2 py-1.5"
          >
            <option value="">All sources</option>
            {sources.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No journal entries"
            description="Double-entry journal entries will appear here as invoices, payments, and adjustments are posted."
            icon={BookOpen}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Reference</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Description</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Source</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginated.map(e => {
                    const ss = STATUS_STYLES[e.status];
                    const src = SOURCE_STYLES[e.source] || 'bg-gray-100 text-gray-700';
                    const totalDr = totalDebits(e);
                    return (
                      <tr key={e.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{formatDate(e.entry_date)}</td>
                        <td className="px-4 py-3 font-mono text-sm text-gray-900">{e.reference}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 max-w-sm truncate">{e.description}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${src}`}>
                            {e.source.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">{formatNaira(totalDr)}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${ss.bg} ${ss.text}`}>
                            {e.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => openDetail(e)}
                            className="text-xs bg-primary-50 hover:bg-primary-100 text-primary-700 px-2 py-1 rounded font-medium flex items-center gap-1 ml-auto"
                          >
                            <Eye className="w-3 h-3" />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={page} limit={limit} total={filtered.length} onChange={setPage} />
          </>
        )}
      </div>

      {selected && (
        <JournalDetailModal
          entry={selected}
          loading={loadingDetail}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: any; color: string }) {
  const colors: Record<string, string> = {
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="text-xs text-gray-500 uppercase tracking-wide">{label}</div>
      <div className={`text-2xl font-bold text-gray-900 mt-1`}>{value}</div>
    </div>
  );
}

function JournalDetailModal({ entry, loading, onClose }: { entry: JournalEntry; loading: boolean; onClose: () => void }) {
  const totalDr = entry.line_items?.reduce((acc, li) => acc + Number(li.debit_amount || 0), 0) || 0;
  const totalCr = entry.line_items?.reduce((acc, li) => acc + Number(li.credit_amount || 0), 0) || 0;

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900 font-mono">{entry.reference}</h2>
            <p className="text-sm text-gray-600 mt-1">{entry.description}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
              <span>Date: {formatDate(entry.entry_date)}</span>
              <span>•</span>
              <span>Source: {entry.source}</span>
              <span>•</span>
              <span>Status: {entry.status}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading line items…</div>
          ) : entry.line_items && entry.line_items.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left px-2 py-2 text-xs font-medium text-gray-500 uppercase">Account</th>
                  <th className="text-left px-2 py-2 text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="text-right px-2 py-2 text-xs font-medium text-gray-500 uppercase">Debit</th>
                  <th className="text-right px-2 py-2 text-xs font-medium text-gray-500 uppercase">Credit</th>
                </tr>
              </thead>
              <tbody>
                {entry.line_items.map(li => (
                  <tr key={li.id} className="border-b border-gray-100">
                    <td className="px-2 py-2 font-mono text-xs text-gray-600">{li.account_id.slice(0, 8)}…</td>
                    <td className="px-2 py-2 text-sm text-gray-700">{li.description}</td>
                    <td className="px-2 py-2 text-sm text-right font-medium">
                      {Number(li.debit_amount) > 0 ? formatNaira(li.debit_amount) : '—'}
                    </td>
                    <td className="px-2 py-2 text-sm text-right font-medium">
                      {Number(li.credit_amount) > 0 ? formatNaira(li.credit_amount) : '—'}
                    </td>
                  </tr>
                ))}
                <tr className="font-bold bg-gray-50">
                  <td colSpan={2} className="px-2 py-2 text-sm text-gray-900">Total</td>
                  <td className="px-2 py-2 text-sm text-right text-gray-900">{formatNaira(totalDr)}</td>
                  <td className="px-2 py-2 text-sm text-right text-gray-900">{formatNaira(totalCr)}</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <div className="text-center py-8 text-gray-500">No line items</div>
          )}

          <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
            <span>ID: <span className="font-mono">{entry.id}</span></span>
            <span>•</span>
            <span>Transaction: <span className="font-mono">{entry.transaction_id.slice(0, 8)}…</span></span>
          </div>
        </div>
      </div>
    </div>
  );
}
