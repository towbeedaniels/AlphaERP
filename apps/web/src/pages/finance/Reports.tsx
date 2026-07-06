import { useEffect, useState, useCallback } from 'react';
import { FileBarChart, TrendingUp, Wallet, Scale, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import InlineError from '../../components/InlineError';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import { getTrialBalance, getProfitLoss, getBalanceSheet } from '../../api/financials';
import type { TrialBalanceReport, ProfitLossReport, BalanceSheetReport } from '../../types';

function formatNaira(n: string | number | undefined): string {
  const num = Number(n || 0);
  return `₦${num.toLocaleString('en-NG', { maximumFractionDigits: 2 })}`;
}

function formatDate(s?: string): string {
  if (!s) return '—';
  return new Date(s).toLocaleDateString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

type ReportTab = 'trial-balance' | 'profit-loss' | 'balance-sheet';

const TAB_CONFIG: Array<{ key: ReportTab; label: string; icon: any }> = [
  { key: 'trial-balance', label: 'Trial Balance', icon: Scale },
  { key: 'profit-loss', label: 'Profit & Loss', icon: TrendingUp },
  { key: 'balance-sheet', label: 'Balance Sheet', icon: Wallet },
];

export default function Reports() {
  const [tab, setTab] = useState<ReportTab>('trial-balance');
  const [asOf, setAsOf] = useState<string>(new Date().toISOString().slice(0, 10));
  const [from, setFrom] = useState<string>(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
  const [to, setTo] = useState<string>(new Date().toISOString().slice(0, 10));

  const [tb, setTb] = useState<TrialBalanceReport | null>(null);
  const [pl, setPl] = useState<ProfitLossReport | null>(null);
  const [bs, setBs] = useState<BalanceSheetReport | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      if (tab === 'trial-balance') {
        const r = await getTrialBalance(asOf);
        setTb(r);
        setPl(null); setBs(null);
      } else if (tab === 'profit-loss') {
        const r = await getProfitLoss(from, to);
        setPl(r);
        setTb(null); setBs(null);
      } else {
        const r = await getBalanceSheet(asOf);
        setBs(r);
        setTb(null); setPl(null);
      }
    } catch (e: any) {
      const msg = e?.response?.data?.message || e.message || 'Failed to load report';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [tab, asOf, from, to]);

  useEffect(() => { fetch(); }, [fetch]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Reports"
        description="Trial balance, profit & loss, and balance sheet"
      />

      {error && <InlineError message={error} onRetry={fetch} />}

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex border-b border-gray-200 overflow-x-auto">
          {TAB_CONFIG.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-5 py-3 text-sm font-medium border-b-2 flex items-center gap-2 whitespace-nowrap transition ${
                tab === key
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="p-5 border-b border-gray-200 flex flex-wrap items-center gap-3 bg-gray-50">
          <Calendar className="w-4 h-4 text-gray-500" />
          {(tab === 'trial-balance' || tab === 'balance-sheet') && (
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500">As of:</label>
              <input
                type="date"
                value={asOf}
                onChange={e => setAsOf(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
          )}
          {tab === 'profit-loss' && (
            <>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">From:</label>
                <input
                  type="date"
                  value={from}
                  onChange={e => setFrom(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">To:</label>
                <input
                  type="date"
                  value={to}
                  onChange={e => setTo(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>
            </>
          )}
          <button
            onClick={fetch}
            className="ml-auto bg-primary-600 hover:bg-primary-700 text-white px-4 py-1.5 rounded-md text-sm font-medium"
          >
            Generate
          </button>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={4} />
        ) : tab === 'trial-balance' && tb ? (
          <TrialBalanceView report={tb} />
        ) : tab === 'profit-loss' && pl ? (
          <ProfitLossView report={pl} />
        ) : tab === 'balance-sheet' && bs ? (
          <BalanceSheetView report={bs} />
        ) : (
          <EmptyState
            title="No data"
            description="Click Generate to load this report."
            icon={FileBarChart}
          />
        )}
      </div>
    </div>
  );
}

function TrialBalanceView({ report }: { report: TrialBalanceReport }) {
  return (
    <div className="p-5">
      <div className="text-sm text-gray-600 mb-3">As of <strong>{formatDate(report.as_of_date)}</strong></div>
      <table className="w-full">
        <thead>
          <tr className="border-b-2 border-gray-300">
            <th className="text-left px-3 py-2 text-xs font-medium text-gray-500 uppercase">Code</th>
            <th className="text-left px-3 py-2 text-xs font-medium text-gray-500 uppercase">Account</th>
            <th className="text-right px-3 py-2 text-xs font-medium text-gray-500 uppercase">Opening</th>
            <th className="text-right px-3 py-2 text-xs font-medium text-gray-500 uppercase">Debit</th>
            <th className="text-right px-3 py-2 text-xs font-medium text-gray-500 uppercase">Credit</th>
            <th className="text-right px-3 py-2 text-xs font-medium text-gray-500 uppercase">Closing</th>
          </tr>
        </thead>
        <tbody>
          {report.accounts.map(a => (
            <tr key={a.account_id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="px-3 py-2 font-mono text-xs">{a.account_code}</td>
              <td className="px-3 py-2 text-sm">
                <div className="font-medium text-gray-900">{a.account_name}</div>
                <div className="text-xs text-gray-500">{a.account_type}</div>
              </td>
              <td className="px-3 py-2 text-sm text-right text-gray-600">{formatNaira(a.opening_balance)}</td>
              <td className="px-3 py-2 text-sm text-right font-medium text-gray-900">{formatNaira(a.debit_total)}</td>
              <td className="px-3 py-2 text-sm text-right font-medium text-gray-900">{formatNaira(a.credit_total)}</td>
              <td className={`px-3 py-2 text-sm text-right font-bold ${
                Number(a.closing_balance) < 0 ? 'text-red-600' : 'text-gray-900'
              }`}>{formatNaira(a.closing_balance)}</td>
            </tr>
          ))}
          <tr className="border-t-2 border-gray-300 bg-gray-50 font-bold">
            <td colSpan={3} className="px-3 py-2 text-sm">Totals</td>
            <td className="px-3 py-2 text-sm text-right">{formatNaira(report.total_debit)}</td>
            <td className="px-3 py-2 text-sm text-right">{formatNaira(report.total_credit)}</td>
            <td className="px-3 py-2 text-sm text-right">—</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function ProfitLossView({ report }: { report: ProfitLossReport }) {
  return (
    <div className="p-5">
      <div className="text-sm text-gray-600 mb-3">
        Period: <strong>{formatDate(report.from_date)}</strong> to <strong>{formatDate(report.to_date)}</strong>
      </div>
      <div className="space-y-4">
        <Section title="Revenue" lines={report.revenue} total={report.total_revenue} color="green" />
        <Section title="Cost of Goods Sold" lines={report.cogs} total={report.total_cogs} color="amber" />
        <SummaryRow label="Gross Profit" value={report.gross_profit} emphasis />
        <Section title="Operating Expenses" lines={report.expenses} total={report.total_expenses} color="red" />
        <SummaryRow label="Net Profit / (Loss)" value={report.net_profit} emphasis highlight />
      </div>
    </div>
  );
}

function BalanceSheetView({ report }: { report: BalanceSheetReport }) {
  return (
    <div className="p-5">
      <div className="text-sm text-gray-600 mb-3">As of <strong>{formatDate(report.as_of_date)}</strong></div>
      <div className="space-y-4">
        <Section title="Assets" lines={report.assets} total={report.total_assets} color="blue" />
        <Section title="Liabilities" lines={report.liabilities} total={report.total_liabilities} color="red" />
        <Section title="Equity" lines={report.equity} total={report.total_equity} color="purple" />
        <SummaryRow label="Total Liabilities + Equity" value={report.total_liability_equity} emphasis />
        <SummaryRow label="Total Assets" value={report.total_assets} emphasis />
        <SummaryRow
          label="Balance Check"
          value={
            Math.abs(Number(report.total_assets) - Number(report.total_liability_equity)) < 1
              ? '0 (Balanced)'
              : formatNaira(Number(report.total_assets) - Number(report.total_liability_equity))
          }
          emphasis
          highlight={Math.abs(Number(report.total_assets) - Number(report.total_liability_equity)) < 1}
        />
      </div>
    </div>
  );
}

function Section({ title, lines, total, color }: { title: string; lines: any[]; total: string; color: string }) {
  const colorClasses: Record<string, string> = {
    green: 'border-green-300 bg-green-50',
    red: 'border-red-300 bg-red-50',
    amber: 'border-amber-300 bg-amber-50',
    blue: 'border-blue-300 bg-blue-50',
    purple: 'border-purple-300 bg-purple-50',
  };
  return (
    <div className={`border rounded-lg overflow-hidden ${colorClasses[color] || ''}`}>
      <div className="px-4 py-2 bg-white border-b border-gray-200 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <span className="font-bold text-gray-900">{formatNaira(total)}</span>
      </div>
      {lines.length === 0 ? (
        <div className="px-4 py-3 text-sm text-gray-500">No entries</div>
      ) : (
        <table className="w-full">
          <tbody>
            {lines.map((l, i) => (
              <tr key={i} className="border-t border-gray-100 bg-white">
                <td className="px-4 py-2 font-mono text-xs text-gray-500 w-20">{l.account_code}</td>
                <td className="px-4 py-2 text-sm text-gray-700">{l.account_name}</td>
                <td className="px-4 py-2 text-sm text-right font-medium">{formatNaira(l.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function SummaryRow({ label, value, emphasis, highlight }: { label: string; value: string; emphasis?: boolean; highlight?: boolean }) {
  return (
    <div className={`px-4 py-3 rounded-lg flex items-center justify-between ${
      highlight ? 'bg-primary-50 border border-primary-200' : 'bg-gray-50 border border-gray-200'
    }`}>
      <span className={`text-sm ${emphasis ? 'font-semibold' : ''} text-gray-900`}>{label}</span>
      <span className={`text-lg ${emphasis ? 'font-bold' : 'font-medium'} ${highlight ? 'text-primary-700' : 'text-gray-900'}`}>
        {formatNaira(value)}
      </span>
    </div>
  );
}
