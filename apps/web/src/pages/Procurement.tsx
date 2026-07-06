import { useState, useEffect, useCallback } from 'react';
import { Building2, FileText, ShoppingCart, PackageCheck, Plus, Eye } from 'lucide-react';
import * as procurementApi from '../api/procurement';
import type { Supplier, Requisition, PurchaseOrder, GoodsReceipt } from '../types';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import FilterBar from '../components/FilterBar';
import ConfirmDialog from '../components/ConfirmDialog';

type Tab = 'suppliers' | 'requisitions' | 'purchase-orders' | 'goods-receipts';

const tabs: { id: Tab; label: string; icon: any }[] = [
  { id: 'suppliers', label: 'Suppliers', icon: Building2 },
  { id: 'requisitions', label: 'Requisitions', icon: FileText },
  { id: 'purchase-orders', label: 'Purchase Orders', icon: ShoppingCart },
  { id: 'goods-receipts', label: 'Goods Receipts', icon: PackageCheck },
];

export default function Procurement() {
  const [tab, setTab] = useState<Tab>('suppliers');
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Procurement</h1>
        <p className="text-gray-500 mt-1">Suppliers, requisitions, purchase orders, and goods receipt management</p>
      </div>
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition ${tab === id ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}>
            <Icon className="w-4 h-4" />{label}
          </button>
        ))}
      </div>
      {tab === 'suppliers' && <SuppliersTab />}
      {tab === 'requisitions' && <RequisitionsTab />}
      {tab === 'purchase-orders' && <PurchaseOrdersTab />}
      {tab === 'goods-receipts' && <GoodsReceiptsTab />}
    </div>
  );
}

/* ---------- Suppliers ---------- */
function SuppliersTab() {
  const [data, setData] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Supplier | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const r = await procurementApi.listSuppliers({ page, limit: 20, search: search || undefined });
      setData(r.data); setTotal(r.total);
    } catch {} finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetch(); }, [fetch]);

  return (
    <div className="space-y-4">
      <FilterBar search={search} onSearchChange={(v) => { setSearch(v); setPage(1); }}>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus className="w-4 h-4" /> New Supplier
        </button>
      </FilterBar>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={5} cols={6} /> : data.length === 0 ? <EmptyState title="No suppliers found" description="Create your first supplier to get started." action={showForm ? undefined : { label: 'New Supplier', onClick: () => setShowForm(true) }} /> : (
          <>
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['Code', 'Name', 'TIN', 'Email', 'Phone', 'Status', ''].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead><tbody className="divide-y divide-gray-100">
              {data.map(s => (
                <tr key={s.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{s.supplierCode}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{s.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{s.tin || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{s.email || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{s.phone || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                  <td className="px-4 py-3"><button onClick={() => setSelected(s)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400"><Eye className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody></table>
            <Pagination page={page} limit={20} total={total} onChange={setPage} />
          </>
        )}
      </div>
      {selected && <SupplierDetail supplier={selected} onClose={() => setSelected(null)} />}
      {showForm && <SupplierForm onClose={() => { setShowForm(false); fetch(); }} />}
    </div>
  );
}

function SupplierDetail({ supplier, onClose }: { supplier: Supplier; onClose: () => void }) {
  const [perf, setPerf] = useState<any>(null);
  useEffect(() => {
    procurementApi.getSupplierPerformance(supplier.id).then(setPerf).catch(() => {});
  }, [supplier.id]);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-gray-900 mb-4">{supplier.name}</h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[['Code', supplier.supplierCode], ['TIN', supplier.tin || '—'], ['Email', supplier.email || '—'], ['Phone', supplier.phone || '—'],
            ['Address', supplier.address || '—'], ['City', supplier.city || '—'], ['State', supplier.state || '—'],
            ['Payment Terms', supplier.paymentTerms || '—'], ['Credit Limit', supplier.creditLimit ? `₦${supplier.creditLimit.toLocaleString()}` : '—'],
            ['Lead Time', supplier.leadTimeDays ? `${supplier.leadTimeDays} days` : '—'], ['Status', ''],
          ].map(([label, value]) => (
            <div key={label}><p className="text-xs text-gray-500 uppercase">{label}</p>
              {label === 'Status' ? <StatusBadge status={supplier.status} /> : <p className="text-sm font-medium text-gray-900 mt-0.5">{value}</p>}</div>
          ))}
        </div>
        {perf && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Performance</h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
              <span>Orders: {perf.totalOrders}</span>
              <span>Completed: {perf.completedOrders}</span>
              <span>On-Time: {perf.onTimeDelivery} ({perf.onTimeRate}%)</span>
              <span>Total Spend: ₦{perf.totalSpend?.toLocaleString()}</span>
            </div>
          </div>
        )}
        <button onClick={onClose} className="mt-4 w-full text-sm text-gray-500 hover:text-gray-700 py-2">Close</button>
      </div>
    </div>
  );
}

function SupplierForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', tin: '', address: '', city: '', state: '', paymentTerms: '' });
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try { await procurementApi.createSupplier(form); onClose(); } catch {} finally { setSaving(false); }
  };
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={onClose}>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-gray-900 mb-4">New Supplier</h2>
        <div className="space-y-3">
          {(['name', 'email', 'phone', 'tin', 'address', 'city', 'state', 'paymentTerms'] as const).map(f => (
            <div key={f}><label className="block text-xs font-medium text-gray-600 capitalize mb-1">{f.replace(/([A-Z])/g, ' $1')}</label>
              <input type={f === 'email' ? 'email' : 'text'} value={form[f]} onChange={e => setForm({ ...form, [f]: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" required={f === 'name'} />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Requisitions ---------- */
function RequisitionsTab() {
  const [data, setData] = useState<Requisition[]>([]); const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1); const [total, setTotal] = useState(0); const [selected, setSelected] = useState<Requisition | null>(null);
  const fetch = useCallback(async () => { setLoading(true); try { const r = await procurementApi.listRequisitions({ page, limit: 20 }); setData(r.data); setTotal(r.total); } catch {} finally { setLoading(false); } }, [page]);
  useEffect(() => { fetch(); }, [fetch]);
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={5} cols={6} /> : data.length === 0 ? <EmptyState title="No requisitions found" /> : (
          <>
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['PR #', 'Title', 'Status', 'Priority', 'Total Est.', 'Date', ''].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead><tbody className="divide-y divide-gray-100">
              {data.map(r => (
                <tr key={r.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{r.prNumber}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{r.title}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3">{r.priority && <StatusBadge status={r.priority} />}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{r.totalEstimated != null ? `₦${r.totalEstimated.toLocaleString()}` : '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><button onClick={() => setSelected(r)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400"><Eye className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody></table>
            <Pagination page={page} limit={20} total={total} onChange={setPage} />
          </>
        )}
      </div>
      {selected && <RequisitionDetail req={selected} onClose={() => { setSelected(null); fetch(); }} />}
    </div>
  );
}

function RequisitionDetail({ req, onClose }: { req: Requisition; onClose: () => void }) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const handleApprove = async () => { setActionLoading('approve'); try { await procurementApi.approveRequisition(req.id); onClose(); } catch {} finally { setActionLoading(null); } };
  const handleReject = async () => { setActionLoading('reject'); try { await procurementApi.rejectRequisition(req.id, 'Rejected'); onClose(); } catch {} finally { setActionLoading(null); } };
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div><h2 className="text-lg font-bold text-gray-900">{req.title}</h2><p className="text-sm font-mono text-gray-500">{req.prNumber}</p></div>
          <StatusBadge status={req.status} />
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          {[['Priority', req.priority || '—'], ['Requested By', req.requestedBy || '—'], ['Required Date', req.requiredDate ? new Date(req.requiredDate).toLocaleDateString() : '—'],
            ['Total Est.', req.totalEstimated != null ? `₦${req.totalEstimated.toLocaleString()}` : '—'], ['Created', new Date(req.createdAt).toLocaleDateString()]].map(([l, v]) => (
            <div key={l}><p className="text-xs text-gray-500 uppercase">{l}</p><p className="text-sm font-medium text-gray-900 mt-0.5">{v}</p></div>
          ))}
        </div>
        {req.items?.length > 0 && (
          <div className="mb-4"><h3 className="text-sm font-semibold text-gray-700 mb-2">Line Items</h3>
            <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs text-gray-500 uppercase">
              <th className="py-1 pr-2">#</th><th className="py-1 pr-2">Description</th><th className="py-1 pr-2 text-right">Qty</th><th className="py-1 pr-2 text-right">Unit Price</th><th className="py-1 text-right">Total</th></tr></thead>
              <tbody>{req.items.map((item, i) => (
                <tr key={i} className="border-b border-gray-100"><td className="py-1.5 pr-2 text-gray-500">{item.lineNumber}</td>
                  <td className="py-1.5 pr-2">{item.description}</td><td className="py-1.5 pr-2 text-right">{item.quantity} {item.unit}</td>
                  <td className="py-1.5 pr-2 text-right">₦{item.estimatedUnitPrice?.toLocaleString()}</td>
                  <td className="py-1.5 text-right">₦{item.estimatedTotal?.toLocaleString()}</td></tr>
              ))}</tbody></table>
          </div>
        )}
        {req.status === 'pending_approval' && (
          <div className="flex gap-2">
            <button onClick={handleApprove} disabled={actionLoading !== null} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">{actionLoading === 'approve' ? '...' : 'Approve'}</button>
            <button onClick={handleReject} disabled={actionLoading !== null} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">{actionLoading === 'reject' ? '...' : 'Reject'}</button>
          </div>
        )}
        <button onClick={onClose} className="mt-4 w-full text-sm text-gray-500 hover:text-gray-700 py-2">Close</button>
      </div>
    </div>
  );
}

/* ---------- Purchase Orders ---------- */
function PurchaseOrdersTab() {
  const [data, setData] = useState<PurchaseOrder[]>([]); const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1); const [total, setTotal] = useState(0); const [selected, setSelected] = useState<PurchaseOrder | null>(null);
  const fetch = useCallback(async () => { setLoading(true); try { const r = await procurementApi.listPurchaseOrders({ page, limit: 20 }); setData(r.data); setTotal(r.total); } catch {} finally { setLoading(false); } }, [page]);
  useEffect(() => { fetch(); }, [fetch]);
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={5} cols={7} /> : data.length === 0 ? <EmptyState title="No purchase orders found" /> : (
          <>
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['PO #', 'Title', 'Supplier', 'Status', 'Total', 'Date', ''].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead><tbody className="divide-y divide-gray-100">
              {data.map(po => (
                <tr key={po.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{po.poNumber}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{po.title}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{po.supplierName || po.supplierId?.slice(0, 8) || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={po.status} /></td>
                  <td className="px-4 py-3 text-sm text-gray-600">₦{po.totalAmount?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(po.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><button onClick={() => setSelected(po)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400"><Eye className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody></table>
            <Pagination page={page} limit={20} total={total} onChange={setPage} />
          </>
        )}
      </div>
      {selected && <PurchaseOrderDetail po={selected} onClose={() => { setSelected(null); fetch(); }} />}
    </div>
  );
}

function PurchaseOrderDetail({ po, onClose }: { po: PurchaseOrder; onClose: () => void }) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const handleApprove = async () => { setActionLoading('approve'); try { await procurementApi.approvePurchaseOrder(po.id); onClose(); } catch {} finally { setActionLoading(null); } };
  const handleSend = async () => { setActionLoading('send'); try { await procurementApi.sendPurchaseOrder(po.id); onClose(); } catch {} finally { setActionLoading(null); } };
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div><h2 className="text-lg font-bold text-gray-900">{po.title}</h2><p className="text-sm font-mono text-gray-500">{po.poNumber}</p></div>
          <StatusBadge status={po.status} />
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          {[['Supplier', po.supplierName || po.supplierId], ['Total Amount', `₦${po.totalAmount?.toLocaleString()}`], ['Subtotal', `₦${po.subtotal?.toLocaleString()}`],
            ['Tax', `₦${po.taxAmount?.toLocaleString() || '0'}`], ['Order Date', po.orderDate ? new Date(po.orderDate).toLocaleDateString() : '—'],
            ['Delivery', po.expectedDeliveryDate ? new Date(po.expectedDeliveryDate).toLocaleDateString() : '—'],
          ].map(([l, v]) => (
            <div key={l}><p className="text-xs text-gray-500 uppercase">{l}</p><p className="text-sm font-medium text-gray-900 mt-0.5">{v}</p></div>
          ))}
        </div>
        {po.lineItems?.length > 0 && (
          <div className="mb-4"><h3 className="text-sm font-semibold text-gray-700 mb-2">Line Items</h3>
            <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs text-gray-500 uppercase">
              <th className="py-1 pr-2">#</th><th className="py-1 pr-2">Description</th><th className="py-1 pr-2 text-right">Qty</th><th className="py-1 pr-2 text-right">Unit Price</th><th className="py-1 text-right">Total</th></tr></thead>
              <tbody>{po.lineItems.map((item, i) => (
                <tr key={i} className="border-b border-gray-100"><td className="py-1.5 pr-2 text-gray-500">{item.lineNumber}</td>
                  <td className="py-1.5 pr-2">{item.description}</td><td className="py-1.5 pr-2 text-right">{item.quantity} {item.unit}</td>
                  <td className="py-1.5 pr-2 text-right">₦{item.unitPrice?.toLocaleString()}</td>
                  <td className="py-1.5 text-right">₦{item.totalPrice?.toLocaleString()}</td></tr>
              ))}</tbody></table>
          </div>
        )}
        {po.status === 'pending_approval' && (
          <button onClick={handleApprove} disabled={actionLoading !== null} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">{actionLoading === 'approve' ? '...' : 'Approve'}</button>
        )}
        {po.status === 'approved' && (
          <button onClick={handleSend} disabled={actionLoading !== null} className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">{actionLoading === 'send' ? '...' : 'Send to Supplier'}</button>
        )}
        <button onClick={onClose} className="mt-4 w-full text-sm text-gray-500 hover:text-gray-700 py-2">Close</button>
      </div>
    </div>
  );
}

/* ---------- Goods Receipts ---------- */
function GoodsReceiptsTab() {
  const [data, setData] = useState<GoodsReceipt[]>([]); const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1); const [total, setTotal] = useState(0); const [selected, setSelected] = useState<GoodsReceipt | null>(null);
  const fetch = useCallback(async () => { setLoading(true); try { const r = await procurementApi.listGoodsReceipts({ page, limit: 20 }); setData(r.data); setTotal(r.total); } catch {} finally { setLoading(false); } }, [page]);
  useEffect(() => { fetch(); }, [fetch]);
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? <TableSkeleton rows={5} cols={6} /> : data.length === 0 ? <EmptyState title="No goods receipts found" /> : (
          <>
            <table className="w-full"><thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['GRN #', 'PO #', 'Supplier', 'Date', 'Status', 'Items', ''].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead><tbody className="divide-y divide-gray-100">
              {data.map(gr => (
                <tr key={gr.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{gr.grnNumber}</td>
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{gr.poNumber || gr.purchaseOrderId?.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{gr.supplierName || gr.supplierId?.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(gr.receivedDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><StatusBadge status={gr.status} /></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{gr.items?.length || 0}</td>
                  <td className="px-4 py-3"><button onClick={() => setSelected(gr)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400"><Eye className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody></table>
            <Pagination page={page} limit={20} total={total} onChange={setPage} />
          </>
        )}
      </div>
      {selected && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-xl w-full mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-gray-900 mb-4">GRN {selected.grnNumber}</h2>
            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              {[['PO', selected.poNumber || selected.purchaseOrderId], ['Supplier', selected.supplierName || selected.supplierId],
                ['Date', new Date(selected.receivedDate).toLocaleDateString()], ['Status', selected.status],
                ['Received By', selected.receivedBy || '—'], ['Inspected', selected.inspectionPassed != null ? (selected.inspectionPassed ? 'Passed' : 'Failed') : '—'],
              ].map(([l, v]) => (
                <div key={l}><p className="text-xs text-gray-500 uppercase">{l}</p><p className="text-sm font-medium text-gray-900 mt-0.5">{v as string}</p></div>
              ))}
            </div>
            {selected.items?.length > 0 && (
              <div><h3 className="text-sm font-semibold text-gray-700 mb-2">Items</h3>
                <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs text-gray-500 uppercase">
                  <th className="py-1 pr-2">Item</th><th className="py-1 pr-2 text-right">Ordered</th><th className="py-1 pr-2 text-right">Received</th><th className="py-1 pr-2 text-right">Accepted</th><th className="py-1 text-right">Rejected</th></tr></thead>
                  <tbody>{selected.items.map((item, i) => (
                    <tr key={i} className="border-b border-gray-100"><td className="py-1.5 pr-2">{item.description}</td>
                      <td className="py-1.5 pr-2 text-right">{item.quantityOrdered}</td><td className="py-1.5 pr-2 text-right">{item.quantityReceived}</td>
                      <td className="py-1.5 pr-2 text-right">{item.quantityAccepted}</td><td className="py-1.5 text-right">{item.quantityRejected}</td></tr>
                  ))}</tbody></table>
              </div>
            )}
            <button onClick={() => setSelected(null)} className="mt-4 w-full text-sm text-gray-500 hover:text-gray-700 py-2">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
