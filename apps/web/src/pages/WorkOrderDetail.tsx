import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit3 } from 'lucide-react';
import * as woApi from '../api/workOrders';
import type { WorkOrder } from '../types';
import StatusBadge from '../components/StatusBadge';
import { DetailSkeleton } from '../components/LoadingSkeleton';
import ConfirmDialog from '../components/ConfirmDialog';

export default function WorkOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [wo, setWo] = useState<WorkOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<string | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', description: '', priority: 'medium' as string });

  useEffect(() => {
    if (!id) return;
    woApi.getWorkOrder(id)
      .then((r) => { setWo(r); setEditForm({ title: r.title, description: r.description || '', priority: r.priority }); })
      .catch(() => navigate('/work-orders'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAction = async (action: string) => {
    if (!wo) return;
    setActionLoading(action);
    setConfirmAction(null);
    try {
      let updated;
      switch (action) {
        case 'assign': updated = await woApi.assignWorkOrder(wo.id, ''); break;
        case 'start': updated = await woApi.startWorkOrder(wo.id); break;
        case 'complete': updated = await woApi.completeWorkOrder(wo.id); break;
        case 'approve': updated = await woApi.approveWorkOrder(wo.id); break;
        case 'cancel': updated = await woApi.cancelWorkOrder(wo.id); break;
        default: return;
      }
      setWo(updated);
    } catch { setError(`Failed to ${action} work order`); }
    finally { setActionLoading(null); }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wo) return;
    setActionLoading('edit');
    try {
      const updated = await woApi.updateWorkOrder(wo.id, editForm as any);
      setWo(updated); setShowEdit(false);
    } catch { setError('Failed to update'); }
    finally { setActionLoading(null); }
  };

  if (loading) return <div className="max-w-3xl"><DetailSkeleton /></div>;
  if (!wo) return null;

  const transitions: Record<string, { action: string; label: string; variant: 'primary' | 'danger' | 'success' }[]> = {
    open: [{ action: 'assign', label: 'Assign', variant: 'primary' }],
    assigned: [
      { action: 'start', label: 'Start Work', variant: 'primary' },
      { action: 'cancel', label: 'Cancel', variant: 'danger' },
    ],
    in_progress: [
      { action: 'complete', label: 'Complete', variant: 'success' },
      { action: 'cancel', label: 'Cancel', variant: 'danger' },
    ],
    completed: [{ action: 'approve', label: 'Approve', variant: 'success' }],
  };

  return (
    <div className="max-w-3xl space-y-6">
      <button onClick={() => navigate('/work-orders')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Work Orders
      </button>

      {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl font-bold text-gray-900">{wo.title}</h1>
              <StatusBadge status={wo.status} />
              <StatusBadge status={wo.priority} />
            </div>
            <p className="text-sm text-gray-500 font-mono">{wo.workOrderNumber || wo.id}</p>
          </div>
          <button onClick={() => setShowEdit(!showEdit)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400">
            <Edit3 className="w-4 h-4" />
          </button>
        </div>

        {showEdit && (
          <form onSubmit={handleEdit} className="mb-6 p-4 bg-gray-50 rounded-xl space-y-3">
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Title</label>
              <input type="text" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
              <textarea rows={3} value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none" /></div>
            <div className="flex gap-2">
              <button type="submit" disabled={actionLoading === 'edit'} className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
                {actionLoading === 'edit' ? 'Saving...' : 'Save'}
              </button>
              <button type="button" onClick={() => setShowEdit(false)} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2">Cancel</button>
            </div>
          </form>
        )}

        {wo.description && <p className="text-gray-700 mb-6">{wo.description}</p>}

        <div className="grid grid-cols-2 gap-4 mb-6">
          {[
            ['Type', wo.type?.replace('_', ' ') || '—'], ['Asset', wo.assetName || wo.assetId || '—'],
            ['Site', wo.siteName || wo.siteId || '—'], ['Assigned To', wo.assignedToName || '—'],
            ['Estimated Hours', wo.estimatedHours?.toString() || '—'], ['Actual Hours', wo.actualHours?.toString() || '—'],
            ['Labor Cost', wo.laborCost != null ? `₦${wo.laborCost.toLocaleString()}` : '—'],
            ['Parts Cost', wo.partsCost != null ? `₦${wo.partsCost.toLocaleString()}` : '—'],
            ['Total Cost', wo.totalCost != null ? `₦${wo.totalCost.toLocaleString()}` : '—'],
            ['SLA Deadline', wo.slaDeadline ? new Date(wo.slaDeadline).toLocaleDateString() : '—'],
            ['Scheduled Start', wo.scheduledStart ? new Date(wo.scheduledStart).toLocaleString() : '—'],
            ['Scheduled End', wo.scheduledEnd ? new Date(wo.scheduledEnd).toLocaleString() : '—'],
            ['Started At', wo.startedAt ? new Date(wo.startedAt).toLocaleString() : '—'],
            ['Completed At', wo.completedAt ? new Date(wo.completedAt).toLocaleString() : '—'],
            ['Created', new Date(wo.createdAt).toLocaleDateString()], ['Updated', new Date(wo.updatedAt).toLocaleDateString()],
          ].map(([label, value]) => (
            <div key={label}><p className="text-xs text-gray-500 uppercase">{label}</p><p className="text-sm font-medium text-gray-900 mt-0.5">{value}</p></div>
          ))}
        </div>

        {wo.resolutionNotes && (
          <div className="mb-6"><p className="text-xs text-gray-500 uppercase mb-1">Resolution Notes</p>
            <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{wo.resolutionNotes}</p></div>
        )}

        <div className="flex gap-2">
          {(transitions[wo.status] || []).map(({ action, label, variant }) => (
            <button key={action} onClick={() => setConfirmAction(action)}
              disabled={actionLoading !== null}
              className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition disabled:opacity-50 ${
                variant === 'danger' ? 'bg-red-600 hover:bg-red-700' :
                variant === 'success' ? 'bg-green-600 hover:bg-green-700' :
                'bg-primary-600 hover:bg-primary-700'
              }`}>
              {actionLoading === action ? '...' : label}
            </button>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={confirmAction !== null}
        title={`${confirmAction ? confirmAction.charAt(0).toUpperCase() + confirmAction.slice(1) : ''} Work Order`}
        message={`Are you sure you want to ${confirmAction} "${wo.title}"?`}
        confirmLabel={confirmAction ? confirmAction.charAt(0).toUpperCase() + confirmAction.slice(1) : ''}
        variant={confirmAction === 'cancel' ? 'danger' : confirmAction === 'complete' || confirmAction === 'approve' ? 'info' : 'warning'}
        onConfirm={() => confirmAction && handleAction(confirmAction)}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
