import { useEffect, useState, useCallback, useMemo } from 'react';
import { Calculator, FileText, TrendingDown } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import InlineError from '../../components/InlineError';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import {
  getTaxRates, getWHTMatrix, getPAYEBrackets, computePAYE, computeStatutoryDeductions,
} from '../../api/financials';
import type { TaxRate, WHTMatrixRow, PAYEBracket, PAYEComputeResponse, StatutoryDeductionsResponse } from '../../types';

function formatNaira(n: string | number | undefined): string {
  return `₦${Number(n || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 })}`;
}

function formatPercent(n: string | number): string {
  return `${Number(n).toFixed(2)}%`;
}

const TAX_TYPE_LABELS: Record<string, string> = {
  vat: 'VAT',
  wht: 'WHT',
  paye: 'PAYE',
  pension: 'Pension',
  nsitf: 'NSITF',
  itf: 'ITF',
  nhf: 'NHF',
  development_levy: 'Dev. Levy',
  cit: 'CIT',
};

const TAX_TYPE_COLORS: Record<string, string> = {
  vat: 'bg-green-100 text-green-700',
  wht: 'bg-amber-100 text-amber-700',
  paye: 'bg-blue-100 text-blue-700',
  pension: 'bg-purple-100 text-purple-700',
  nsitf: 'bg-pink-100 text-pink-700',
  itf: 'bg-indigo-100 text-indigo-700',
  nhf: 'bg-red-100 text-red-700',
  development_levy: 'bg-orange-100 text-orange-700',
  cit: 'bg-gray-100 text-gray-700',
};

export default function TaxCenter() {
  const [rates, setRates] = useState<TaxRate[]>([]);
  const [whtMatrix, setWhtMatrix] = useState<WHTMatrixRow[]>([]);
  const [payeBrackets, setPayeBrackets] = useState<PAYEBracket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('');

  const [grossPay, setGrossPay] = useState<string>('500000');
  const [payeResult, setPayeResult] = useState<PAYEComputeResponse | null>(null);
  const [deductionsResult, setDeductionsResult] = useState<StatutoryDeductionsResponse | null>(null);
  const [computing, setComputing] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [ratesRes, whtRes, payeRes] = await Promise.all([
        getTaxRates({ countryCode: 'NG' }),
        getWHTMatrix('NG'),
        getPAYEBrackets('NG'),
      ]);
      setRates(ratesRes);
      setWhtMatrix(whtRes.matrix || []);
      setPayeBrackets(payeRes.brackets || []);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e.message || 'Failed to load tax data';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const filteredRates = useMemo(() => {
    return typeFilter ? rates.filter(r => r.tax_type === typeFilter) : rates;
  }, [rates, typeFilter]);

  const compute = async () => {
    const gp = Number(grossPay);
    if (!gp || gp <= 0) {
      toast.error('Enter a valid gross pay amount');
      return;
    }
    setComputing(true);
    try {
      const [paye, ded] = await Promise.all([
        computePAYE(gp, 'NG'),
        computeStatutoryDeductions(gp, 'NG'),
      ]);
      setPayeResult(paye);
      setDeductionsResult(ded);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Calculation failed');
    } finally {
      setComputing(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tax Center"
        description="Nigerian tax rates, WHT matrix, PAYE brackets, and statutory deduction calculator"
      />

      {error && <InlineError message={error} onRetry={fetch} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Tax Rates (Nigeria)
            </h3>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-2 py-1.5"
            >
              <option value="">All tax types</option>
              {Object.entries(TAX_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <TableSkeleton rows={6} cols={4} />
          ) : filteredRates.length === 0 ? (
            <EmptyState
              title="No tax rates"
              description="Tax rates will appear here once seeded."
              icon={FileText}
            />
          ) : (
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Rate</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Effective</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredRates.map(r => (
                    <tr key={r.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${TAX_TYPE_COLORS[r.tax_type] || 'bg-gray-100 text-gray-700'}`}>
                          {TAX_TYPE_LABELS[r.tax_type] || r.tax_type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium text-gray-900">{r.name}</div>
                        {r.description && <div className="text-xs text-gray-500">{r.description}</div>}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">
                        {Number(r.rate) === 0 ? '—' : formatPercent(r.rate)}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {new Date(r.effective_from).toLocaleDateString('en-NG', { month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-3">
            <Calculator className="w-4 h-4" />
            PAYE / Deductions Calculator
          </h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Monthly Gross Pay (₦)</label>
              <input
                type="number"
                value={grossPay}
                onChange={e => setGrossPay(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
            <button
              onClick={compute}
              disabled={computing}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:bg-primary-300"
            >
              {computing ? 'Computing…' : 'Calculate'}
            </button>
          </div>

          {payeResult && (
            <div className="mt-4 space-y-2">
              <CalcRow label="Gross Pay" value={formatNaira(payeResult.gross_pay)} />
              <CalcRow label="PAYE Tax" value={formatNaira(payeResult.paye_tax)} danger />
              <CalcRow label="Net Pay" value={formatNaira(payeResult.net_pay)} highlight />
            </div>
          )}

          {deductionsResult && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">Statutory Deductions</div>
              <div className="space-y-2 text-sm">
                <CalcRow label="Pension (EE 10%)" value={formatNaira(deductionsResult.pension_ee)} small />
                <CalcRow label="Pension (ER 8%)" value={formatNaira(deductionsResult.pension_er)} small />
                <CalcRow label="NSITF (1%)" value={formatNaira(deductionsResult.nsitf)} small />
                <CalcRow label="ITF (1%)" value={formatNaira(deductionsResult.itf)} small />
                <CalcRow label="NHF (2.5%)" value={formatNaira(deductionsResult.nhf)} small />
                <CalcRow label="Dev. Levy (4%)" value={formatNaira(deductionsResult.dev_levy)} small />
                <CalcRow label="Net Pay (after EE)" value={formatNaira(deductionsResult.net_pay)} highlight small />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-200 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-gray-900">WHT Matrix (Nigeria)</h3>
          </div>
          {loading ? (
            <TableSkeleton rows={4} cols={4} />
          ) : whtMatrix.length === 0 ? (
            <EmptyState title="No WHT rates" icon={TrendingDown} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Transaction Type</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Resident Indiv.</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Resident Corp.</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Non-Resident</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {whtMatrix.map((m, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 capitalize">{m.transaction_type}</td>
                      <td className="px-4 py-3 text-sm text-right">{formatPercent(m.resident_individual)}</td>
                      <td className="px-4 py-3 text-sm text-right">{formatPercent(m.resident_corporate)}</td>
                      <td className="px-4 py-3 text-sm text-right">{formatPercent(m.non_resident)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-200 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-semibold text-gray-900">PAYE Brackets (NTA 2025)</h3>
          </div>
          {loading ? (
            <TableSkeleton rows={4} cols={3} />
          ) : payeBrackets.length === 0 ? (
            <EmptyState title="No PAYE brackets" icon={FileText} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Lower Bound</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Upper Bound</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payeBrackets.map((b, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-right font-mono">{formatNaira(b.lower_bound)}</td>
                      <td className="px-4 py-3 text-sm text-right font-mono">
                        {Number(b.upper_bound) === 0 ? '∞' : formatNaira(b.upper_bound)}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-bold">{formatPercent(b.rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CalcRow({ label, value, danger, highlight, small }: { label: string; value: string; danger?: boolean; highlight?: boolean; small?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${small ? 'py-0.5' : 'py-1'}`}>
      <span className={`${small ? 'text-xs' : 'text-sm'} text-gray-600`}>{label}</span>
      <span className={`${small ? 'text-xs' : 'text-sm'} font-medium ${
        danger ? 'text-red-600' : highlight ? 'text-primary-700 font-bold' : 'text-gray-900'
      }`}>
        {value}
      </span>
    </div>
  );
}
