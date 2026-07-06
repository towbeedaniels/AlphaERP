import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Receipt, FileText, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import * as financeApi from '../api/finance';
import type { WorkOrder } from '../types';
import { useAuth } from '../auth/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import FilterBar from '../components/FilterBar';
import InlineError from '../components/InlineError';

const formatNaira = (n: number) => `₦${Number(n || 0).toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;

export default function FinanceQueue() {
  const { user } = useAuth();
  const [data, setData] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await financeApi.listInvoicableWorkOrders({ page, limit: 20 });
      setData(r.data || []); setTotal(r.total || 0);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Failed to load finance queue';
      setError(msg);
      toast.error(msg);
    } finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetch(); }, [fetch]);

  const filtered = search
    ? data.filter((o) =>
        (o.workOrderNumber || '').toLowerCase().includes(search.toLowerCase()) ||
        (o.title || '').toLowerCase().includes(search.toLowerCase()))
    : data;

  const totalAmount = data.reduce((sum, o) => sum + (o.totalCost ?? 0), 0);
  const estimatedVat = totalAmount * 0.075;
  const estimatedNet = totalAmount + estimatedVat;

  const handleGenerateInvoice = async (wo: WorkOrder) => {
    if (!user) return;
    setActionLoading(wo.id);
    try {
      const result = await financeApi.generateInvoice(wo.id, {
        actorId: user.id,
        actorName: `${user.firstName} ${user.lastName}`,
      });
      toast.success(`Invoice generation started for ${wo.workOrderNumber}. ${result.message}`);
      fetch();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Failed to start invoice generation';
      toast.error(msg);
    } finally { setActionLoading(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Finance Queue</h1>
          <p className="text-gray-500 mt-1">Vendor-validated work orders ready for invoicing</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Receipt className="w-5 h-5 text-primary-600" />
          <span className="font-medium text-gray-700">{total} pending</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Cost (ex-VAT)</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{formatNaira(totalAmount)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Estimated VAT (7.5%)</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{formatNaira(estimatedVat)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Estimated Net Total</div>
          <div className="text-2xl font-bold text-primary-700 mt-1">{formatNaira(estimatedNet)}</div>
        </div>
      </div>

      {error && (
        <InlineError
          title="Could not load finance queue"
          message={error}
          onRetry={fetch}
          onDismiss={() => setError(null)}
        />
      )}

      <FilterBar search={search} onSearchChange={setSearch} />

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={5} cols={6} /> : filtered.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No work orders ready for invoicing"
            description="When procurement validates vendor information on completed work orders, they will appear here."
          />
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['WO #', 'Title', 'Status', 'Total Cost', 'Vendor Validated', 'Action'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(wo => (
                  <tr key={wo.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-sm font-mono text-gray-500">
                      <Link to={`/work-orders/${wo.id}`} className="hover:text-primary-600">
                        {wo.workOrderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{wo.title}</td>
                    <td className="px-4 py-3"><StatusBadge status={wo.status} /></td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{formatNaira(wo.totalCost ?? 0)}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {wo.vendorValidatedAt
                        ? new Date(wo.vendorValidatedAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleGenerateInvoice(wo)}
                        disabled={actionLoading === wo.id}
                        className="inline-flex items-center gap-1.5 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white px-3 py-1.5 rounded-md text-xs font-medium transition"
                      >
                        {actionLoading === wo.id
                          ? <Loader2 className="w-3 h-3 animate-spin" />
                          : <FileText className="w-3 h-3" />}
                        Generate Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={page} limit={20} total={total} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
