import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Clock, ArrowRight, Edit3, Plus, FileText, Send, MessageSquare, UserCheck } from 'lucide-react';
import type { DocumentTimelineEntry } from '../types';
import { getTimeline } from '../api/timeline';

interface TimelineProps {
  entityType: 'work_request' | 'work_order' | 'purchase_order' | 'contract';
  entityId: string;
}

const ACTION_LABELS: Record<string, string> = {
  created: 'Created',
  updated: 'Updated',
  submitted: 'Submitted',
  review_started: 'Review Started',
  reviewed: 'Reviewed',
  review_rejected: 'Review Rejected',
  approval_requested: 'Approval Requested',
  approval_level_assigned: 'Approver Assigned',
  approved: 'Approved',
  rejected: 'Rejected',
  converted: 'Converted',
  assigned: 'Assigned',
  started: 'Started',
  completed: 'Completed',
  cancelled: 'Cancelled',
  closed: 'Closed',
  comment_added: 'Comment Added',
  status_changed: 'Status Changed',
  attachment_added: 'Attachment Added',
};

const ACTION_ICONS: Record<string, typeof Plus> = {
  created: Plus,
  updated: Edit3,
  submitted: Send,
  reviewed: UserCheck,
  approved: CheckCircle,
  rejected: XCircle,
  converted: FileText,
  started: ArrowRight,
  completed: CheckCircle,
  cancelled: XCircle,
  review_rejected: XCircle,
  approval_requested: Clock,
  approval_level_assigned: UserCheck,
  closed: CheckCircle,
  comment_added: MessageSquare,
  status_changed: ArrowRight,
  assigned: UserCheck,
  review_started: Clock,
  attachment_added: Plus,
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function relativeTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  return `${days}d ago`;
}

export default function Timeline({ entityType, entityId }: TimelineProps) {
  const [entries, setEntries] = useState<DocumentTimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getTimeline(entityType, entityId)
      .then((data) => { if (mounted) setEntries(data); })
      .catch(() => { if (mounted) setEntries([]); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [entityType, entityId]);

  if (loading) {
    return <div className="text-sm text-gray-500">Loading timeline...</div>;
  }

  if (entries.length === 0) {
    return <div className="text-sm text-gray-500">No activity yet.</div>;
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {entries.map((e, idx) => {
          const Icon = ACTION_ICONS[e.action] || Clock;
          const isLast = idx === entries.length - 1;
          const statusChange = e.oldStatus && e.newStatus
            ? `${e.oldStatus} → ${e.newStatus}`
            : null;
          return (
            <li key={e.id}>
              <div className="relative pb-8">
                {!isLast && (
                  <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                )}
                <div className="relative flex space-x-3">
                  <div>
                    <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                      e.action === 'approved' || e.action === 'completed'
                        ? 'bg-green-500 text-white'
                        : e.action === 'rejected' || e.action === 'review_rejected' || e.action === 'cancelled'
                          ? 'bg-red-500 text-white'
                          : e.action === 'converted'
                            ? 'bg-purple-500 text-white'
                            : 'bg-blue-500 text-white'
                    }`}>
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 pt-1.5">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {ACTION_LABELS[e.action] || e.action}
                          {statusChange && (
                            <span className="ml-2 text-xs font-normal text-gray-500">
                              ({statusChange})
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500">
                          by {e.actorName || 'system'}
                          {e.actorRole && <span className="ml-1 text-gray-400">({e.actorRole})</span>}
                        </p>
                      </div>
                      <div className="text-right text-xs text-gray-500">
                        <div>{relativeTime(e.createdAt)}</div>
                        <div className="text-gray-400">{formatDateTime(e.createdAt)}</div>
                      </div>
                    </div>
                    {e.comment && (
                      <p className="mt-1 text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded">
                        {e.comment}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
