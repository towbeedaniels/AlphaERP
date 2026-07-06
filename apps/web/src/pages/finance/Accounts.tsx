import { useEffect, useState, useCallback, useMemo } from 'react';
import { Wallet, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import InlineError from '../../components/InlineError';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import { listAccounts, createAccount } from '../../api/accounts';
import type { Account, AccountType } from '../../types';

function formatNaira(n: string | number): string {
  return `₦${Number(n || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 })}`;
}

const ACCOUNT_TYPE_STYLES: Record<AccountType, { bg: string; text: string }> = {
  asset: { bg: 'bg-blue-100', text: 'text-blue-700' },
  liability: { bg: 'bg-red-100', text: 'text-red-700' },
  equity: { bg: 'bg-purple-100', text: 'text-purple-700' },
  revenue: { bg: 'bg-green-100', text: 'text-green-700' },
  expense: { bg: 'bg-amber-100', text: 'text-amber-700' },
  contra_asset: { bg: 'bg-gray-100', text: 'text-gray-700' },
  contra_liability: { bg: 'bg-gray-100', text: 'text-gray-700' },
};

const ACCOUNT_TYPES: AccountType[] = ['asset', 'liability', 'equity', 'revenue', 'expense', 'contra_asset', 'contra_liability'];

export default function Accounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await listAccounts();
      setAccounts(data);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e.message || 'Failed to load accounts';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const filtered = useMemo(() => {
    return accounts.filter(a => {
      if (typeFilter && a.account_type !== typeFilter) return false;
      if (search) {
        const s = search.toLowerCase();
        return (
          a.code.toLowerCase().includes(s) ||
          a.name.toLowerCase().includes(s) ||
          a.description?.toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [accounts, search, typeFilter]);

  const totals = useMemo(() => {
    const byType: Record<string, number> = {};
    filtered.forEach(a => {
      byType[a.account_type] = (byType[a.account_type] || 0) + Number(a.current_balance || 0);
    });
    return byType;
  }, [filtered]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chart of Accounts"
        description="All GL accounts with balances"
        action={
          <button
            onClick={() => setShowCreate(true)}
            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Account
          </button>
        }
      />

      {error && <InlineError message={error} onRetry={fetch} />}

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {ACCOUNT_TYPES.map(t => {
          const total = totals[t] || 0;
          if (filtered.every(a => a.account_type !== t)) return null;
          return (
            <div key={t} className="bg-white rounded-lg border border-gray-200 p-3">
              <div className="text-xs text-gray-500 uppercase tracking-wide">{t.replace('_', ' ')}</div>
              <div className={`text-sm font-bold mt-1 ${total < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                {formatNaira(total)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-200 flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search by code or name…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm w-72 focus:ring-2 focus:ring-primary-500 outline-none"
          />
          <div className="flex items-center gap-2 ml-auto">
            <label className="text-xs text-gray-500">Type:</label>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-2 py-1.5"
            >
              <option value="">All types</option>
              {ACCOUNT_TYPES.map(t => (
                <option key={t} value={t}>{t.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No accounts found"
            description="Try adjusting your filters or create a new account."
            icon={Wallet}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Code</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Opening</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Current Balance</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(a => {
                  const ts = ACCOUNT_TYPE_STYLES[a.account_type];
                  return (
                    <tr key={a.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-sm text-gray-900">{a.code}</td>
                      <td className="px-4 py-3 text-sm">
                        <div className="font-medium text-gray-900">{a.name}</div>
                        {a.description && <div className="text-xs text-gray-500">{a.description}</div>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${ts.bg} ${ts.text}`}>
                          {a.account_type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-600">
                        {formatNaira(a.opening_balance)}
                      </td>
                      <td className={`px-4 py-3 text-sm text-right font-medium ${
                        Number(a.current_balance) < 0 ? 'text-red-600' : 'text-gray-900'
                      }`}>
                        {formatNaira(a.current_balance)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                          a.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {a.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreate && <CreateAccountModal onClose={() => setShowCreate(false)} onSuccess={() => { setShowCreate(false); fetch(); }} />}
    </div>
  );
}

function CreateAccountModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState({
    code: '',
    name: '',
    description: '',
    account_type: 'asset' as AccountType,
    currency: 'NGN',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.name) {
      setError('Code and name are required');
      return;
    }
    setSaving(true); setError(null);
    try {
      await createAccount(form);
      toast.success(`Account ${form.code} created`);
      onSuccess();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create account');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-md w-full" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">New Account</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-red-50 text-red-700 px-3 py-2 rounded text-sm">{error}</div>}
          <Field label="Code" required>
            <input
              type="text"
              value={form.code}
              onChange={e => setForm({ ...form, code: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="e.g. 11000"
            />
          </Field>
          <Field label="Name" required>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="e.g. Petty Cash"
            />
          </Field>
          <Field label="Type" required>
            <select
              value={form.account_type}
              onChange={e => setForm({ ...form, account_type: e.target.value as AccountType })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            >
              {ACCOUNT_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
            </select>
          </Field>
          <Field label="Description">
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </Field>
          <Field label="Currency">
            <input
              type="text"
              value={form.currency}
              onChange={e => setForm({ ...form, currency: e.target.value })}
              maxLength={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </Field>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:bg-primary-300"
            >
              {saving ? 'Creating…' : 'Create Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}
