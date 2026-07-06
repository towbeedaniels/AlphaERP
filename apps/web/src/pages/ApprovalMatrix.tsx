import { useState, useEffect, useCallback } from 'react';
import { Plus, X } from 'lucide-react';
import * as approvalApi from '../api/approval';
import type { ApprovalRule, ApprovalDocumentType, ApprovalLevelName } from '../types';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import InlineError from '../components/InlineError';

const DOC_TYPES: { value: ApprovalDocumentType; label: string }[] = [
  { value: 'work_request', label: 'Work Request' },
  { value: 'purchase_order', label: 'Purchase Order' },
  { value: 'requisition', label: 'Requisition' },
  { value: 'contract', label: 'Contract' },
];

const LEVELS: { value: ApprovalLevelName; label: string }[] = [
  { value: 'head_of_department', label: 'Head of Department' },
  { value: 'managing_director', label: 'Managing Director' },
  { value: 'finance_review', label: 'Finance Review' },
  { value: 'contract_review', label: 'Contract Review' },
];

function CreateRuleModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    documentType: 'work_request' as ApprovalDocumentType,
    amountMin: 0,
    amountMax: 500000,
    levelCount: 1,
    levelName1: 'head_of_department' as ApprovalLevelName,
    levelName2: 'managing_director' as ApprovalLevelName,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setError('');
    try {
      await approvalApi.createApprovalRule({
        name: form.name,
        description: form.description,
        documentType: form.documentType,
        amountMin: form.amountMin,
        amountMax: form.levelCount === 2 || form.amountMax > 0 ? form.amountMax : undefined,
        levelCount: form.levelCount,
        levelName1: form.levelName1,
        levelName2: form.levelCount === 2 ? form.levelName2 : undefined,
        priority: 10,
        isActive: true,
      });
      onCreated(); onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">New Approval Rule</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          {error && <div className="bg-red-50 text-red-700 px-3 py-2 rounded text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Document Type *</label>
            <select value={form.documentType} onChange={e => setForm({ ...form, documentType: e.target.value as ApprovalDocumentType })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
              {DOC_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount Min (₦)</label>
              <input type="number" min="0" value={form.amountMin}
                onChange={e => setForm({ ...form, amountMin: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount Max (₦) — empty for no limit</label>
              <input type="number" min="0" value={form.amountMax}
                onChange={e => setForm({ ...form, amountMax: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Approval Levels</label>
            <select value={form.levelCount} onChange={e => setForm({ ...form, levelCount: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
              <option value={1}>1 level (e.g., HOD only)</option>
              <option value={2}>2 levels (e.g., HOD + MD)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Level 1</label>
              <select value={form.levelName1} onChange={e => setForm({ ...form, levelName1: e.target.value as ApprovalLevelName })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
                {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </div>
            {form.levelCount === 2 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Level 2</label>
                <select value={form.levelName2} onChange={e => setForm({ ...form, levelName2: e.target.value as ApprovalLevelName })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
                  {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" disabled={submitting}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg">
              {submitting ? 'Creating...' : 'Create Rule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ApprovalMatrix() {
  const [rules, setRules] = useState<ApprovalRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [docFilter, setDocFilter] = useState<string>('');
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await approvalApi.listApprovalRules(docFilter as any || undefined);
      setRules(r);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load approval rules');
    } finally { setLoading(false); }
  }, [docFilter]);

  useEffect(() => { fetch(); }, [fetch]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Approval Matrix</h1>
          <p className="text-gray-500 mt-1">Configure approval rules by document type, amount, and required levels</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus className="w-4 h-4" /> New Rule
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setDocFilter('')} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${docFilter === '' ? 'bg-primary-100 text-primary-700' : 'bg-white border border-gray-300'}`}>All</button>
        {DOC_TYPES.map(t => (
          <button key={t.value} onClick={() => setDocFilter(t.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${docFilter === t.value ? 'bg-primary-100 text-primary-700' : 'bg-white border border-gray-300'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <InlineError
          title="Could not load approval matrix"
          message={error}
          onRetry={fetch}
          onDismiss={() => setError(null)}
        />
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={5} cols={5} /> : rules.length === 0 ? (
          <EmptyState title="No approval rules" description="Configure approval rules to route documents automatically based on type and amount." />
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Name', 'Document Type', 'Amount Range', 'Levels', 'Active'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rules.map(r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-gray-900">{r.name}</div>
                    {r.description && <div className="text-xs text-gray-500 mt-0.5">{r.description}</div>}
                  </td>
                  <td className="px-4 py-3 text-sm capitalize">{r.documentType.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3 text-sm">
                    ₦{r.amountMin.toLocaleString()}
                    {r.amountMax ? ` – ₦${r.amountMax.toLocaleString()}` : ' – ∞'}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex items-center gap-1">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">
                        L1: {r.levelName1.replace(/_/g, ' ')}
                      </span>
                      {r.levelName2 && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700">
                          L2: {r.levelName2.replace(/_/g, ' ')}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {r.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && <CreateRuleModal onClose={() => setShowCreate(false)} onCreated={fetch} />}
    </div>
  );
}
