import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import * as wrApi from '../api/workRequests';
import type { WorkRequest } from '../types';
import StatusBadge from '../components/StatusBadge';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import InlineError from '../components/InlineError';
import { useAuth } from '../auth/AuthContext';

type QueueRole = 'procurement' | 'auditor';

export default function ReviewQueue() {
  const { user } = useAuth();
  const [procurementData, setProcurementData] = useState<WorkRequest[]>([]);
  const [auditorData, setAuditorData] = useState<WorkRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const isSuperAdmin = user.role === 'super_admin';
      const canProcurement = isSuperAdmin || user.role === 'procurement';
      const canAudit = isSuperAdmin || user.role === 'auditor';

      const [proc, aud] = await Promise.all([
        canProcurement ? wrApi.getReviewerQueue('procurement') : Promise.resolve([]),
        canAudit ? wrApi.getReviewerQueue('auditor') : Promise.resolve([]),
      ]);
      setProcurementData(proc);
      setAuditorData(aud);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load review queue');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  if (!user || !['procurement', 'auditor', 'super_admin'].includes(user.role)) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <p className="text-gray-500">This page is for auditors and procurement reviewers. Your role: <span className="font-mono">{user?.role}</span></p>
      </div>
    );
  }

  const tabs: { id: QueueRole | 'all'; label: string; data: WorkRequest[] }[] = [
    { id: 'procurement', label: 'Procurement Review', data: procurementData },
    { id: 'auditor', label: 'Audit Review', data: auditorData },
  ];

  if (user.role === 'super_admin') {
    tabs.push({
      id: 'all',
      label: 'All',
      data: [...procurementData, ...auditorData].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Review Queue</h1>
        <p className="text-gray-500 mt-1">Review submitted work requests and accept or reject them</p>
      </div>

      <QueueTabs tabs={tabs} loading={loading} error={error} onRetry={fetch} onDismissError={() => setError(null)} />
    </div>
  );
}

function QueueTabs({
  tabs, loading, error, onRetry, onDismissError,
}: {
  tabs: { id: string; label: string; data: WorkRequest[] }[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onDismissError: () => void;
}) {
  const [active, setActive] = useState<string>(tabs[0]?.id ?? 'procurement');
  const current = tabs.find(t => t.id === active) ?? tabs[0];

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="border-b border-gray-200 px-2">
        <nav className="flex gap-1 overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                active === t.id
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.label}
              <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">
                {t.data.length}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {error && (
        <div className="p-4 border-b border-gray-200">
          <InlineError
            title="Could not load review queue"
            message={error}
            onRetry={onRetry}
            onDismiss={onDismissError}
          />
        </div>
      )}

      <div className="p-0">
        {loading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : current.data.length === 0 ? (
          <EmptyState
            title="Nothing to review"
            description={`There are no work requests waiting in this queue.`}
          />
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['WR #', 'Title', 'Status', 'Priority', 'Amount', 'Requester', 'Created'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {current.data.map(wr => (
                <tr key={`${current.id}-${wr.id}`} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{wr.wrNumber}</td>
                  <td className="px-4 py-3">
                    <Link to={`/work-requests/${wr.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-800">{wr.title}</Link>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={wr.status} /></td>
                  <td className="px-4 py-3"><StatusBadge status={wr.priority} /></td>
                  <td className="px-4 py-3 text-sm">₦{wr.estimatedAmount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{wr.requesterName}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(wr.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
