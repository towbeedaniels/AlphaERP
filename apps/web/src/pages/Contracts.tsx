import { useState, useEffect, useCallback } from 'react';
import { Eye, Filter } from 'lucide-react';
import * as contractsApi from '../api/contracts';
import type { Contract } from '../types';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import FilterBar from '../components/FilterBar';
import ConfirmDialog from '../components/ConfirmDialog';
import InlineError from '../components/InlineError';

export default function Contracts() {
  const [data, setData] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState<string>('');
  const [selected, setSelected] = useState<Contract | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: any = { page, limit: 20 };
      if (filter === 'active') params.activeOnly = true;
      if (filter === 'expiring') params.expiringSoon = 30;
      if (filter && !['active', 'expiring'].includes(filter)) params.status = filter;
      const r = await contractsApi.listContracts(params);
      setData(r.data); setTotal(r.total);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load contracts');
    } finally { setLoading(false); }
  }, [page, filter]);

  useEffect(() => { fetch(); }, [fetch]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Contracts & SLAs</h1>
        <p className="text-gray-500 mt-1">Service contracts, SLA rules, milestones, and rate cards</p>
      </div>

      <FilterBar>
        <div className="flex gap-2">
          {[{ value: '', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'expiring', label: 'Expiring Soon' },
            { value: 'draft', label: 'Draft' }, { value: 'suspended', label: 'Suspended' }, { value: 'terminated', label: 'Terminated' },
          ].map(f => (
            <button key={f.value} onClick={() => { setFilter(f.value); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${filter === f.value ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </FilterBar>

      {error && (
        <InlineError
          title="Could not load contracts"
          message={error}
          onRetry={fetch}
          onDismiss={() => setError(null)}
        />
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={5} cols={6} /> : data.length === 0 ? <EmptyState title="No contracts found" /> : (
          <>
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['Contract #', 'Name', 'Type', 'Status', 'Value', 'End Date', ''].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead><tbody className="divide-y divide-gray-100">
              {data.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{c.contractNumber}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{c.name}</td>
                  <td className="px-4 py-3"><StatusBadge status={c.contractType} /></td>
                  <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                  <td className="px-4 py-3 text-sm text-gray-600">₦{c.contractValue?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(c.endDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><button onClick={() => setSelected(c)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400"><Eye className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody></table>
            <Pagination page={page} limit={20} total={total} onChange={setPage} />
          </>
        )}
      </div>

      {selected && <ContractDetail contract={selected} onClose={() => { setSelected(null); fetch(); }} />}
    </div>
  );
}

function ContractDetail({ contract, onClose }: { contract: Contract; onClose: () => void }) {
  const [confirmAction, setConfirmAction] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [milestoneUpdating, setMilestoneUpdating] = useState<string | null>(null);

  const handleAction = async (action: string, extra?: string) => {
    setActionLoading(true);
    try {
      if (action === 'activate') await contractsApi.activateContract(contract.id);
      else if (action === 'suspend') await contractsApi.suspendContract(contract.id, extra || 'Suspended');
      else if (action === 'terminate') await contractsApi.terminateContract(contract.id, extra || 'Terminated');
      setConfirmAction(null); onClose();
    } catch {} finally { setActionLoading(false); }
  };

  const handleMilestone = async (name: string, status: string) => {
    setMilestoneUpdating(name);
    try { await contractsApi.updateMilestone(contract.id, name, status); onClose(); } catch {} finally { setMilestoneUpdating(null); }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-2xl w-full mx-4 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div><h2 className="text-lg font-bold text-gray-900">{contract.name}</h2><p className="text-sm font-mono text-gray-500">{contract.contractNumber}</p></div>
          <StatusBadge status={contract.status} />
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          {[['Type', contract.contractType], ['Client', contract.clientName || contract.clientId],
            ['Value', `₦${contract.contractValue?.toLocaleString()}`], ['Currency', contract.currency || 'NGN'],
            ['Start', new Date(contract.startDate).toLocaleDateString()], ['End', new Date(contract.endDate).toLocaleDateString()],
            ['Renewal', contract.renewalType?.replace('_', ' ') || '—'],
            ['Billing', contract.billingFrequency?.replace('_', ' ') || '—'],
            ['Notice Period', contract.noticePeriodDays ? `${contract.noticePeriodDays}d` : '—'],
            ['SLA Penalties', contract.slaPenaltiesIncurred ? `₦${contract.slaPenaltiesIncurred}` : '₦0'],
          ].map(([l, v]) => (
            <div key={l}><p className="text-xs text-gray-500 uppercase">{l}</p><p className="text-sm font-medium text-gray-900 mt-0.5">{v}</p></div>
          ))}
        </div>

        {contract.milestones && contract.milestones.length > 0 && (
          <div className="mb-4"><h3 className="text-sm font-semibold text-gray-700 mb-2">Milestones</h3>
            <div className="space-y-2">
              {contract.milestones.map((m, i) => (
                <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                  <div className="flex-1"><p className="text-sm font-medium text-gray-900">{m.name}</p>
                    <p className="text-xs text-gray-500">Due: {new Date(m.dueDate).toLocaleDateString()}{m.value ? ` | ₦${m.value.toLocaleString()}` : ''}</p></div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={m.status} />
                    {m.status === 'pending' && (
                      <button onClick={() => handleMilestone(m.name, 'completed')} disabled={milestoneUpdating === m.name}
                        className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200">
                        {milestoneUpdating === m.name ? '...' : 'Complete'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {contract.slaRules && contract.slaRules.length > 0 && (
          <div className="mb-4"><h3 className="text-sm font-semibold text-gray-700 mb-2">SLA Rules</h3>
            <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs text-gray-500 uppercase">
              <th className="py-1 pr-2">Priority</th><th className="py-1 pr-2 text-right">Response (min)</th><th className="py-1 text-right">Resolution (min)</th></tr></thead>
              <tbody>{contract.slaRules.map((s, i) => (
                <tr key={i} className="border-b border-gray-100">
                  <td className="py-1.5 pr-2 capitalize">{s.priority}</td>
                  <td className="py-1.5 pr-2 text-right">{s.responseTimeMinutes}</td>
                  <td className="py-1.5 text-right">{s.resolutionTimeMinutes}</td>
                </tr>
              ))}</tbody></table>
          </div>
        )}

        <div className="flex gap-2 flex-wrap">
          {contract.status === 'active' && (
            <>
              <button onClick={() => setConfirmAction('suspend')} className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Suspend</button>
              <button onClick={() => setConfirmAction('terminate')} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Terminate</button>
            </>
          )}
          {contract.status === 'draft' && (
            <button onClick={() => setConfirmAction('activate')} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Activate</button>
          )}
        </div>

        {confirmAction && (
          <ConfirmDialog
            open={true} title={`${confirmAction.charAt(0).toUpperCase() + confirmAction.slice(1)} Contract`}
            message={`Are you sure you want to ${confirmAction} "${contract.name}"?`}
            confirmLabel={confirmAction.charAt(0).toUpperCase() + confirmAction.slice(1)}
            variant={confirmAction === 'activate' ? 'info' : 'danger'}
            onConfirm={() => handleAction(confirmAction)} onCancel={() => setConfirmAction(null)}
          />
        )}

        <button onClick={onClose} className="mt-4 w-full text-sm text-gray-500 hover:text-gray-700 py-2">Close</button>
      </div>
    </div>
  );
}
