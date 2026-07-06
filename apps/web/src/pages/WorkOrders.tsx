import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import * as woApi from '../api/workOrders';
import type { WorkOrder } from '../types';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import FilterBar from '../components/FilterBar';
import InlineError from '../components/InlineError';
import CreateWorkOrder from './CreateWorkOrder';

const statusFilters = [
  { value: '', label: 'All' }, { value: 'open', label: 'Open' }, { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' }, { value: 'completed', label: 'Completed' },
  { value: 'approved', label: 'Approved' }, { value: 'cancelled', label: 'Cancelled' },
];

export default function WorkOrders() {
  const [data, setData] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await woApi.listWorkOrders({ page, limit: 20, status: statusFilter || undefined });
      setData(r.data); setTotal(r.total);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load work orders');
    } finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetch(); }, [fetch]);

  const filtered = search
    ? data.filter((o) =>
        o.title.toLowerCase().includes(search.toLowerCase()) ||
        o.workOrderNumber?.toLowerCase().includes(search.toLowerCase()))
    : data;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Work Orders</h1>
          <p className="text-gray-500 mt-1">Manage maintenance and repair tasks</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus className="w-4 h-4" /> New Work Order
        </button>
      </div>

      <FilterBar search={search} onSearchChange={(v) => setSearch(v)}>
        <div className="flex gap-1 bg-gray-100 p-0.5 rounded-lg">
          {statusFilters.map((f) => (
            <button key={f.value} onClick={() => { setStatusFilter(f.value); setPage(1); }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${statusFilter === f.value ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </FilterBar>

      {error && (
        <InlineError
          title="Could not load work orders"
          message={error}
          onRetry={fetch}
          onDismiss={() => setError(null)}
        />
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={8} cols={6} /> : filtered.length === 0 ? (
          <EmptyState title="No work orders found" description={statusFilter ? `No work orders with status "${statusFilter}".` : 'Create your first work order to get started.'}
            action={statusFilter ? undefined : { label: 'New Work Order', onClick: () => setShowCreate(true) }} />
        ) : (
          <>
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['WO #', 'Title', 'Status', 'Priority', 'Assigned To', 'Created'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead><tbody className="divide-y divide-gray-100">
              {filtered.map(wo => (
                <tr key={wo.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{wo.workOrderNumber || wo.id.slice(0, 8)}</td>
                  <td className="px-4 py-3"><Link to={`/work-orders/${wo.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-800">{wo.title}</Link></td>
                  <td className="px-4 py-3"><StatusBadge status={wo.status} /></td>
                  <td className="px-4 py-3"><StatusBadge status={wo.priority} /></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{wo.assignedToName || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(wo.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody></table>
            <Pagination page={page} limit={20} total={total} onChange={setPage} />
          </>
        )}
      </div>

      {showCreate && <CreateWorkOrder onClose={() => { setShowCreate(false); fetch(); }} />}
    </div>
  );
}
