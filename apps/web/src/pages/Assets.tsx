import { useState, useEffect, useCallback } from 'react';
import { Plus, Eye, GitBranch } from 'lucide-react';
import * as assetApi from '../api/assets';
import type { Asset } from '../types';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import FilterBar from '../components/FilterBar';
import InlineError from '../components/InlineError';

export default function Assets() {
  const [data, setData] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Asset | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [children, setChildren] = useState<Asset[] | null>(null);
  const [showHierarchy, setShowHierarchy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await assetApi.listAssets({ page, limit: 20 });
      setData(r.data); setTotal(r.total);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load assets');
    } finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetch(); }, [fetch]);

  const filtered = search
    ? data.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.assetCode?.toLowerCase().includes(search.toLowerCase()))
    : data;

  const handleHierarchy = async (id: string) => {
    try {
      const kids = await assetApi.getAssetHierarchy(id);
      setChildren(kids); setShowHierarchy(id);
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assets</h1>
          <p className="text-gray-500 mt-1">Managed equipment and property</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus className="w-4 h-4" /> New Asset
        </button>
      </div>

      <FilterBar search={search} onSearchChange={(v) => setSearch(v)} />

      {error && (
        <InlineError
          title="Could not load assets"
          message={error}
          onRetry={fetch}
          onDismiss={() => setError(null)}
        />
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={8} cols={7} /> : filtered.length === 0 ? (
          <EmptyState title="No assets found" description="Create your first asset to get started."
            action={{ label: 'New Asset', onClick: () => setShowForm(true) }} />
        ) : (
          <>
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['Code', 'Name', 'Category', 'Status', 'Location', 'Manufacturer', ''].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead><tbody className="divide-y divide-gray-100">
              {filtered.map(a => (
                <tr key={a.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{a.assetCode}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{a.name}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.category} /></td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{a.location || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{a.manufacturer || '—'}</td>
                  <td className="px-4 py-3 flex gap-1">
                    <button onClick={() => setSelected(a)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400"><Eye className="w-4 h-4" /></button>
                    <button onClick={() => handleHierarchy(a.id)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400"><GitBranch className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody></table>
            <Pagination page={page} limit={20} total={total} onChange={setPage} />
          </>
        )}
      </div>

      {showHierarchy && children && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={() => { setShowHierarchy(null); setChildren(null); }}>
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Child Assets</h3>
            {children.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No child assets</p>
            ) : (
              <div className="space-y-2">
                {children.map(c => (
                  <div key={c.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                    <div className="flex-1"><p className="text-sm font-medium text-gray-900">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.assetCode} — {c.category}</p></div>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => { setShowHierarchy(null); setChildren(null); }} className="mt-4 w-full text-sm text-gray-500 hover:text-gray-700 py-2">Close</button>
          </div>
        </div>
      )}

      {selected && <AssetDetail asset={selected} onClose={() => setSelected(null)} />}
      {showForm && <AssetForm onClose={() => { setShowForm(false); fetch(); }} />}
    </div>
  );
}

function AssetDetail({ asset, onClose }: { asset: Asset; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div><h2 className="text-lg font-bold text-gray-900">{asset.name}</h2><p className="text-sm font-mono text-gray-500">{asset.assetCode}</p></div>
          <StatusBadge status={asset.status} />
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[
            ['Category', asset.category], ['Manufacturer', asset.manufacturer || '—'], ['Model', asset.model || '—'],
            ['Serial #', asset.serialNumber || '—'], ['Location', asset.location || '—'], ['Floor', asset.floor || '—'],
            ['Room', asset.room || '—'], ['Install Date', asset.installDate ? new Date(asset.installDate).toLocaleDateString() : '—'],
            ['Warranty', asset.warrantyExpiry ? new Date(asset.warrantyExpiry).toLocaleDateString() : '—'],
            ['Life Expectancy', asset.lifeExpectancyYears ? `${asset.lifeExpectancyYears}yrs` : '—'],
            ['Replacement Cost', asset.replacementCost ? `₦${asset.replacementCost.toLocaleString()}` : '—'],
            ['Current Value', asset.currentValue ? `₦${asset.currentValue.toLocaleString()}` : '—'],
            ['Purchase Cost', asset.purchaseCost ? `₦${asset.purchaseCost.toLocaleString()}` : '—'],
            ['Parent', asset.parentAssetName || '—'],
          ].map(([label, value]) => (
            <div key={label}><p className="text-xs text-gray-500 uppercase">{label}</p><p className="text-sm font-medium text-gray-900 mt-0.5">{value}</p></div>
          ))}
        </div>
        {asset.description && (
          <div className="mt-4 pt-4 border-t border-gray-200"><p className="text-xs text-gray-500 uppercase mb-1">Description</p>
            <p className="text-sm text-gray-700">{asset.description}</p></div>
        )}
        <button onClick={onClose} className="mt-4 w-full text-sm text-gray-500 hover:text-gray-700 py-2">Close</button>
      </div>
    </div>
  );
}

function AssetForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({
    name: '', description: '', category: 'hvac', siteId: '',
    manufacturer: '', model: '', serialNumber: '', location: '',
    installDate: '', warrantyExpiry: '', purchaseCost: 0,
  });
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      await assetApi.createAsset({
        ...form,
        installDate: form.installDate || undefined,
        warrantyExpiry: form.warrantyExpiry || undefined,
        purchaseCost: form.purchaseCost || undefined,
      });
      onClose();
    } catch {} finally { setSaving(false); }
  };
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={onClose}>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-gray-900 mb-4">New Asset</h2>
        <div className="space-y-3">
          <div><label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" required /></div>
          <div><label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                {['hvac', 'electrical', 'plumbing', 'fire_safety', 'security', 'structural', 'it_equipment', 'furniture', 'vehicle', 'grounds', 'other'].map(c =>
                  <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
              </select></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Site ID</label>
              <input type="text" value={form.siteId} onChange={e => setForm({ ...form, siteId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Manufacturer</label>
              <input type="text" value={form.manufacturer} onChange={e => setForm({ ...form, manufacturer: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Model</label>
              <input type="text" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Serial #</label>
              <input type="text" value={form.serialNumber} onChange={e => setForm({ ...form, serialNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Location</label>
              <input type="text" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Install Date</label>
              <input type="date" value={form.installDate} onChange={e => setForm({ ...form, installDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Warranty Expiry</label>
              <input type="date" value={form.warrantyExpiry} onChange={e => setForm({ ...form, warrantyExpiry: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          </div>
          <div><label className="block text-xs font-medium text-gray-600 mb-1">Purchase Cost (₦)</label>
            <input type="number" min={0} value={form.purchaseCost || ''} onChange={e => setForm({ ...form, purchaseCost: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}
