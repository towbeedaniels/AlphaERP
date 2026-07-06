import { useState, useEffect, useCallback } from 'react';
import { CheckCheck, Mail, MailOpen } from 'lucide-react';
import * as notificationsApi from '../api/notifications';
import type { Notification } from '../types';
import Pagination from '../components/Pagination';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import FilterBar from '../components/FilterBar';
import InlineError from '../components/InlineError';

export default function Notifications() {
  const [data, setData] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [unread, setUnread] = useState(0);
  const [showUnread, setShowUnread] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await notificationsApi.listNotifications({ page, limit: 50, unreadOnly: showUnread || undefined });
      setData(r.data); setTotal(r.total); setUnread(r.unread);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load notifications');
    } finally { setLoading(false); }
  }, [page, showUnread]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleMarkRead = async (id: string) => {
    try { await notificationsApi.markRead(id); fetch(); } catch {}
  };

  const handleMarkAllRead = async () => {
    try { await notificationsApi.markAllRead(); fetch(); } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 mt-1">System alerts and activity notifications</p>
        </div>
        {unread > 0 && (
          <button onClick={handleMarkAllRead} className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium">
            <CheckCheck className="w-4 h-4" /> Mark all read ({unread})
          </button>
        )}
      </div>

      <FilterBar>
        <button onClick={() => { setShowUnread(!showUnread); setPage(1); }}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${showUnread ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          Unread only ({unread})
        </button>
      </FilterBar>

      {error && (
        <InlineError
          title="Could not load notifications"
          message={error}
          onRetry={fetch}
          onDismiss={() => setError(null)}
        />
      )}

      <div className="space-y-2">
        {loading ? <TableSkeleton rows={8} cols={1} /> : data.length === 0 ? (
          <EmptyState title="No notifications" description={showUnread ? 'No unread notifications.' : 'You have no notifications yet.'} />
        ) : (
          data.map((n) => (
            <div key={n.id}
              className={`flex items-start gap-4 px-4 py-3 rounded-xl border transition cursor-pointer ${n.status === 'read' ? 'bg-white border-gray-200' : 'bg-blue-50 border-blue-200'}`}
              onClick={() => n.status !== 'read' && handleMarkRead(n.id)}
            >
              <div className="mt-0.5">
                {n.status === 'read' ? <MailOpen className="w-5 h-5 text-gray-400" /> : <Mail className="w-5 h-5 text-primary-600" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`text-sm ${n.status === 'read' ? 'text-gray-700' : 'text-gray-900 font-medium'}`}>{n.title}</p>
                  {n.status !== 'read' && <span className="w-2 h-2 rounded-full bg-primary-500 shrink-0" />}
                </div>
                {n.body && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>}
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-xs text-gray-400 capitalize">{n.event?.replace(/_/g, ' ')}</span>
                  <span className="text-xs text-gray-400">{new Date(n.createdAt).toLocaleString()}</span>
                  {n.channel !== 'in_app' && <span className="text-xs text-gray-400 capitalize">{n.channel}</span>}
                </div>
              </div>
              {n.status !== 'read' && (
                <button onClick={(e) => { e.stopPropagation(); handleMarkRead(n.id); }}
                  className="p-1.5 rounded hover:bg-blue-100 text-blue-600 shrink-0">
                  <CheckCheck className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
        <Pagination page={page} limit={50} total={total} onChange={setPage} />
      </div>
    </div>
  );
}
