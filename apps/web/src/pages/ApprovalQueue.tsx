import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import * as wrApi from '../api/workRequests';
import * as approvalApi from '../api/approval';
import type { WorkRequest, ApprovalRecord } from '../types';
import StatusBadge from '../components/StatusBadge';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import InlineError from '../components/InlineError';
import { useAuth } from '../auth/AuthContext';

export default function ApprovalQueue() {
  const { user } = useAuth();
  const [myRecords, setMyRecords] = useState<ApprovalRecord[]>([]);
  const [pendingWRs, setPendingWRs] = useState<WorkRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isSuperAdmin = user?.role === 'super_admin';
  const isApprover = isSuperAdmin || user?.role === 'hod' || user?.role === 'md';

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const allRecords: ApprovalRecord[] = await approvalApi.listAllPending();
      const mine = isSuperAdmin
        ? allRecords
        : allRecords.filter(r => r.assignedApproverId === user.id);
      setMyRecords(mine);

      let pending: WorkRequest[] = [];
      if (isSuperAdmin) {
        const [hqd, mdq] = await Promise.all([
          wrApi.getApproverQueue('hod'),
          wrApi.getApproverQueue('md'),
        ]);
        const seen = new Set<string>();
        for (const wr of [...hqd, ...mdq]) {
          if (!seen.has(wr.id)) {
            seen.add(wr.id);
            pending.push(wr);
          }
        }
      } else if (user.role === 'hod' || user.role === 'md') {
        pending = await wrApi.getApproverQueue(user.role as 'hod' | 'md');
      }
      setPendingWRs(pending);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load approval queue');
    } finally {
      setLoading(false);
    }
  }, [user, isSuperAdmin]);

  useEffect(() => { fetch(); }, [fetch]);

  if (!user || !['hod', 'md', 'super_admin'].includes(user.role)) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <p className="text-gray-500">This page is for HODs, MDs, and super admins. Your role: <span className="font-mono">{user?.role}</span></p>
      </div>
    );
  }

  const panel1Title = isSuperAdmin ? 'All Pending Approval Records' : 'Assigned to Me';
  const panel1Subtitle = isSuperAdmin
    ? 'Every record awaiting a decision from any approver'
    : 'You are the chosen approver — your decision is needed';
  const panel2Title = isSuperAdmin ? 'All Pending Work Requests' : 'Awaiting Approver Assignment';
  const panel2Subtitle = isSuperAdmin
    ? 'Combined HOD and MD queues'
    : `Requests eligible for ${user.role === 'hod' ? 'HOD' : 'MD'} approval`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Approval Queue</h1>
        <p className="text-gray-500 mt-1">Work requests awaiting approval</p>
      </div>

      {error && (
        <InlineError
          title="Could not load approval queue"
          message={error}
          onRetry={fetch}
          onDismiss={() => setError(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">{panel1Title}</h2>
            <p className="text-xs text-gray-500 mt-1">{panel1Subtitle}</p>
          </div>
          {loading ? <TableSkeleton rows={3} cols={4} /> : myRecords.length === 0 ? (
            <EmptyState
              title={isSuperAdmin ? 'No pending records' : 'No requests assigned to you'}
              description={isSuperAdmin ? 'There are no approval records waiting for a decision.' : 'You are clear for now. New assignments will appear here.'}
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {myRecords.map(r => (
                <ApprovalRecordItem key={r.id} record={r} />
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">{panel2Title}</h2>
            <p className="text-xs text-gray-500 mt-1">{panel2Subtitle}</p>
          </div>
          {loading ? <TableSkeleton rows={3} cols={4} /> : pendingWRs.length === 0 ? (
            <EmptyState
              title="No pending requests"
              description="No work requests are awaiting approval."
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {pendingWRs.map(wr => (
                <Link key={wr.id} to={`/work-requests/${wr.id}`}
                  className="block px-6 py-3 hover:bg-gray-50 transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{wr.title}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {wr.wrNumber} · ₦{wr.estimatedAmount.toLocaleString()} · {wr.requesterName}
                      </div>
                    </div>
                    <StatusBadge status={wr.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ApprovalRecordItem({ record }: { record: ApprovalRecord }) {
  const [wr, setWr] = useState<WorkRequest | null>(null);

  useEffect(() => {
    if (record.documentType === 'work_request') {
      wrApi.getWorkRequest(record.documentId).then(setWr).catch(() => {});
    }
  }, [record.documentId, record.documentType]);

  return (
    <Link to={`/work-requests/${record.documentId}`}
      className="block px-6 py-4 hover:bg-blue-50 transition border-l-4 border-blue-500">
      <div className="flex justify-between items-start">
        <div>
          <div className="font-medium text-sm text-gray-900">{wr?.title || 'Loading...'}</div>
          <div className="text-xs text-gray-500 mt-1">
            {wr?.wrNumber} · ₦{wr?.estimatedAmount.toLocaleString()} · Level {record.level} ({record.levelName.replace(/_/g, ' ')})
          </div>
        </div>
        <StatusBadge status={record.status} />
      </div>
    </Link>
  );
}
