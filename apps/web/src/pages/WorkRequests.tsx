import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import * as wrApi from '../api/workRequests';
import type { WorkRequest, EligibleApprover } from '../types';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import FilterBar from '../components/FilterBar';
import ConfirmDialog from '../components/ConfirmDialog';
import InlineError from '../components/InlineError';
import { listEligibleApprovers } from '../api/approval';
import { useAuth } from '../auth/AuthContext';

const statusFilters = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'under_cp_review', label: 'CP Review' },
  { value: 'under_audit_review', label: 'Audit Review' },
  { value: 'pending_approval', label: 'Pending Approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'converted', label: 'Converted' },
];

interface CreateWRProps {
  onClose: () => void;
  onCreated: () => void;
}

function CreateWorkRequestModal({ onClose, onCreated }: CreateWRProps) {
  const { user } = useAuth();
  const [cpReviewers, setCpReviewers] = useState<EligibleApprover[]>([]);
  const [auditors, setAuditors] = useState<EligibleApprover[]>([]);

  useEffect(() => {
    listEligibleApprovers('procurement').then(setCpReviewers).catch(() => {});
    listEligibleApprovers('auditor').then(setAuditors).catch(() => {});
  }, []);

  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'corrective',
    priority: 'medium',
    siteId: 'a1b2c3d4-0000-4000-8000-000000000001',
    clientId: 'a1b2c3d4-0000-4000-8000-000000000010',
    assetId: '',
    cpReviewerId: '',
    auditorId: '',
    estimatedAmount: 0,
    requesterName: user ? `${user.firstName} ${user.lastName}` : '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setError('');
    try {
      await wrApi.createWorkRequest({
        ...form,
        type: form.type as any,
        estimatedAmount: Number(form.estimatedAmount),
        requesterName: form.requesterName || (user ? `${user.firstName} ${user.lastName}` : 'Anonymous'),
      });
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">New Work Request</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          {error && <div className="bg-red-50 text-red-700 px-3 py-2 rounded text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea required rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
                <option value="corrective">Corrective</option>
                <option value="preventive">Preventive</option>
                <option value="installation">Installation</option>
                <option value="inspection">Inspection</option>
                <option value="procurement">Procurement</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Amount (₦) *</label>
            <input type="number" required min="0" value={form.estimatedAmount}
              onChange={e => setForm({ ...form, estimatedAmount: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            <p className="text-xs text-gray-500 mt-1">
              ≤ ₦500,000 → HOD approval · &gt; ₦500,000 → HOD + MD approval
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CP Reviewer (Procurement) *</label>
              <select required value={form.cpReviewerId} onChange={e => setForm({ ...form, cpReviewerId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
                <option value="">Select CP reviewer</option>
                {cpReviewers.map(u => (
                  <option key={u.id} value={u.id}>{u.fullName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Auditor *</label>
              <select required value={form.auditorId} onChange={e => setForm({ ...form, auditorId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
                <option value="">Select auditor</option>
                {auditors.map(u => (
                  <option key={u.id} value={u.id}>{u.fullName}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" disabled={submitting}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg">
              {submitting ? 'Creating...' : 'Create Draft'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WorkRequests() {
  const [data, setData] = useState<WorkRequest[]>([]);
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
      const r = await wrApi.listWorkRequests({
        page, limit: 20,
        status: (statusFilter || undefined) as any,
      });
      setData(r.data); setTotal(r.total);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load work requests');
    } finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetch(); }, [fetch]);

  const filtered = search
    ? data.filter((w) =>
        w.title.toLowerCase().includes(search.toLowerCase()) ||
        w.wrNumber.toLowerCase().includes(search.toLowerCase()))
    : data;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Work Requests</h1>
          <p className="text-gray-500 mt-1">Submit and track work requests through CP, Audit and Approval chain</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus className="w-4 h-4" /> New Request
        </button>
      </div>

      <FilterBar search={search} onSearchChange={(v) => setSearch(v)}>
        <div className="flex gap-1 bg-gray-100 p-0.5 rounded-lg overflow-x-auto">
          {statusFilters.map((f) => (
            <button key={f.value} onClick={() => { setStatusFilter(f.value); setPage(1); }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition ${statusFilter === f.value ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </FilterBar>

      {error && (
        <InlineError
          title="Could not load work requests"
          message={error}
          onRetry={fetch}
          onDismiss={() => setError(null)}
        />
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={8} cols={6} /> : filtered.length === 0 ? (
          <EmptyState title="No work requests found"
            description={statusFilter ? `No requests with status "${statusFilter}".` : 'Create your first work request to get started.'}
            action={statusFilter ? undefined : { label: 'New Request', onClick: () => setShowCreate(true) }} />
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['WR #', 'Title', 'Status', 'Priority', 'Requester', 'Amount', 'Created'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(wr => (
                  <tr key={wr.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-sm font-mono text-gray-500">{wr.wrNumber}</td>
                    <td className="px-4 py-3">
                      <Link to={`/work-requests/${wr.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-800">{wr.title}</Link>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={wr.status} /></td>
                    <td className="px-4 py-3"><StatusBadge status={wr.priority} /></td>
                    <td className="px-4 py-3 text-sm text-gray-600">{wr.requesterName}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">₦{wr.estimatedAmount.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{new Date(wr.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={page} limit={20} total={total} onChange={setPage} />
          </>
        )}
      </div>

      {showCreate && <CreateWorkRequestModal onClose={() => setShowCreate(false)} onCreated={fetch} />}
    </div>
  );
}
