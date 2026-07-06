import { useState, useEffect, useCallback } from 'react';
import { Plus, Eye, AlertTriangle, Package } from 'lucide-react';
import * as inventoryApi from '../api/inventory';
import type { InventoryItem } from '../types';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import FilterBar from '../components/FilterBar';
import ConfirmDialog from '../components/ConfirmDialog';
import InlineError from '../components/InlineError';

export default function Inventory() {
  const [data, setData] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [lowStock, setLowStock] = useState(false);
  const [selected, setSelected] = useState<InventoryItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [reorderItems, setReorderItems] = useState<InventoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await inventoryApi.listInventoryItems({
        page, limit: 20, search: search || undefined,
        lowStock: lowStock || undefined,
      });
      setData(r.data); setTotal(r.total);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load inventory');
    } finally { setLoading(false); }
  }, [page, search, lowStock]);

  useEffect(() => { fetch(); }, [fetch]);

  useEffect(() => {
    inventoryApi.checkReorder().then(setReorderItems).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <p className="text-gray-500 mt-1">Spare parts, consumables, and stock management</p>
      </div>

      {reorderItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-800">{reorderItems.length} items below reorder point</p>
            <ul className="text-sm text-amber-700 mt-1 list-disc list-inside">
              {reorderItems.slice(0, 5).map((item) => (
                <li key={item.id}>{item.name} ({item.itemCode}) — Stock: {item.currentStock}, Reorder at: {item.reorderPoint}</li>
              ))}
              {reorderItems.length > 5 && <li>...and {reorderItems.length - 5} more</li>}
            </ul>
          </div>
        </div>
      )}

      <FilterBar search={search} onSearchChange={(v) => { setSearch(v); setPage(1); }}>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input type="checkbox" checked={lowStock} onChange={(e) => { setLowStock(e.target.checked); setPage(1); }}
            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
          Low stock only
        </label>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus className="w-4 h-4" /> New Item
        </button>
      </FilterBar>

      {error && (
        <InlineError
          title="Could not load inventory"
          message={error}
          onRetry={fetch}
          onDismiss={() => setError(null)}
        />
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={5} cols={7} /> : data.length === 0 ? (
          <EmptyState title="No inventory items" description={lowStock ? 'No items below reorder point.' : 'Create your first inventory item.'} />
        ) : (
          <>
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['Code', 'Name', 'Category', 'Stock', 'Reserved', 'Available', 'Reorder', ''].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead><tbody className="divide-y divide-gray-100">
              {data.map(item => {
                const isLow = item.reorderPoint != null && item.currentStock <= item.reorderPoint;
                return (
                  <tr key={item.id} className={`hover:bg-gray-50 transition ${isLow ? 'bg-amber-50/50' : ''}`}>
                    <td className="px-4 py-3 text-sm font-mono text-gray-500">{item.itemCode}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.name}</td>
                    <td className="px-4 py-3"><StatusBadge status={item.category} /></td>
                    <td className={`px-4 py-3 text-sm font-medium ${isLow ? 'text-red-600' : 'text-gray-900'}`}>{item.currentStock}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.reservedStock}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.availableStock}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.reorderPoint ?? '—'}</td>
                    <td className="px-4 py-3"><button onClick={() => setSelected(item)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400"><Eye className="w-4 h-4" /></button></td>
                  </tr>
                );
              })}
            </tbody></table>
            <Pagination page={page} limit={20} total={total} onChange={setPage} />
          </>
        )}
      </div>

      {selected && <InventoryDetail item={selected} onClose={() => { setSelected(null); fetch(); }} />}
      {showForm && <InventoryForm onClose={() => { setShowForm(false); fetch(); }} />}
    </div>
  );
}

function InventoryDetail({ item, onClose }: { item: InventoryItem; onClose: () => void }) {
  const [action, setAction] = useState<'receive' | 'issue' | 'reserve' | 'release' | null>(null);
  const [qty, setQty] = useState(1);
  const [unitCost, setUnitCost] = useState(item.weightedAverageCost || item.unitPrice || 0);
  const [saving, setSaving] = useState(false);

  const handleAction = async () => {
    setSaving(true);
    try {
      if (action === 'receive') await inventoryApi.receiveStock(item.id, qty, unitCost);
      else if (action === 'issue') await inventoryApi.issueStock(item.id, qty);
      else if (action === 'reserve') await inventoryApi.reserveStock(item.id, qty);
      else if (action === 'release') await inventoryApi.releaseReserve(item.id, qty);
      setAction(null); onClose();
    } catch {} finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div><h2 className="text-lg font-bold text-gray-900">{item.name}</h2><p className="text-sm font-mono text-gray-500">{item.itemCode}</p></div>
          <StatusBadge status={item.category} />
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          {[['Current Stock', String(item.currentStock)], ['Reserved', String(item.reservedStock)],
            ['Available', String(item.availableStock)], ['Unit', item.unit],
            ['Reorder Point', String(item.reorderPoint ?? '—')], ['Max Stock', String(item.maxStockLevel ?? '—')],
            ['Lead Time', item.leadTimeDays ? `${item.leadTimeDays}d` : '—'],
            ['Avg Cost', item.weightedAverageCost ? `₦${item.weightedAverageCost.toLocaleString()}` : '—'],
          ].map(([l, v]) => (
            <div key={l}><p className="text-xs text-gray-500 uppercase">{l}</p><p className="text-sm font-medium text-gray-900 mt-0.5">{v}</p></div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {(['receive', 'issue', 'reserve', 'release'] as const).map(a => (
            <button key={a} onClick={() => setAction(a)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${action === a ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>
              {a === 'release' ? 'Release Reserve' : a.charAt(0).toUpperCase() + a.slice(1)}
            </button>
          ))}
        </div>
        {action && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">Quantity</label>
                <input type="number" min={1} value={qty} onChange={e => setQty(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              {action === 'receive' && (
                <div className="flex-1">
                  <label className="block text-xs text-gray-500 mb-1">Unit Cost (₦)</label>
                  <input type="number" min={0} value={unitCost} onChange={e => setUnitCost(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={handleAction} disabled={saving || qty <= 0}
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
                {saving ? 'Processing...' : `Confirm ${action}`}
              </button>
              <button onClick={() => setAction(null)} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2">Cancel</button>
            </div>
          </div>
        )}
        <button onClick={onClose} className="mt-2 w-full text-sm text-gray-500 hover:text-gray-700 py-2">Close</button>
      </div>
    </div>
  );
}

function InventoryForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ name: '', category: 'spare_part' as 'consumable' | 'spare_part' | 'tool' | 'raw_material' | 'stock', unit: 'pcs', reorderPoint: 0, reorderQuantity: 0 });
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try { await inventoryApi.createInventoryItem(form); onClose(); } catch {} finally { setSaving(false); }
  };
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={onClose}>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-gray-900 mb-4">New Inventory Item</h2>
        <div className="space-y-3">
          <div><label className="block text-xs font-medium text-gray-600 mb-1">Name</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" required /></div>
          <div><label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none">
              {['consumable', 'spare_part', 'tool', 'raw_material', 'stock'].map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
            </select></div>
          <div><label className="block text-xs font-medium text-gray-600 mb-1">Unit</label>
            <input type="text" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Reorder Point</label>
              <input type="number" min={0} value={form.reorderPoint} onChange={e => setForm({ ...form, reorderPoint: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Reorder Qty</label>
              <input type="number" min={0} value={form.reorderQuantity} onChange={e => setForm({ ...form, reorderQuantity: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}
