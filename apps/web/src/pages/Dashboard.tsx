import { useEffect, useState } from 'react';
import { Wrench, ClipboardCheck, Clock, AlertTriangle, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getDashboard, getTrends } from '../api/reporting';
import { CardSkeleton } from '../components/LoadingSkeleton';
import type { DashboardResponse, TrendDataPoint } from '../types';

function StatCard({ icon: Icon, label, value, sub, loading }: {
  icon: any; label: string; value: string; sub?: string; loading?: boolean;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
      <div className="p-3 bg-primary-50 rounded-lg"><Icon className="w-6 h-6 text-primary-600" /></div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        {loading ? (
          <div className="h-7 bg-gray-200 rounded w-20 mt-1 animate-pulse" />
        ) : (
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        )}
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [dash, setDash] = useState<DashboardResponse | null>(null);
  const [trends, setTrends] = useState<TrendDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([
      getDashboard().then(setDash).catch(() => setError(true)),
      getTrends({ group_by: 'month' }).then(setTrends).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const kpis = dash?.kpis;
  const portfolio = dash?.portfolio;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertTriangle className="w-10 h-10 text-red-400 mb-3" />
        <h2 className="text-lg font-semibold text-gray-900">Failed to load dashboard</h2>
        <p className="text-sm text-gray-500 mt-1">Check your API connection and try again.</p>
        <button onClick={() => window.location.reload()} className="mt-4 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Facility Management overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Wrench} label="Total Work Orders" value={String(kpis?.backlog?.total ?? (portfolio as any)?.alerts?.activeWorkOrders ?? '—')} loading={loading} />
        <StatCard icon={ClipboardCheck} label="PM Compliance" value={kpis?.pmCompliance ? `${kpis.pmCompliance.value}%` : '—'} sub={`${kpis?.pmCompliance?.completed ?? 0}/${kpis?.pmCompliance?.total ?? 0} completed`} loading={loading} />
        <StatCard icon={Clock} label="MTTR" value={kpis?.mttr ? `${kpis.mttr.value}h` : '—'} sub="Mean time to repair" loading={loading} />
        <StatCard icon={Activity} label="MTBF" value={kpis?.mtbf ? `${kpis.mtbf.value}d` : '—'} sub="Mean time between failures" loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Portfolio</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Total Assets</span><span className="font-medium">{portfolio?.totalAssets ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Replacement Value</span><span className="font-medium">{portfolio?.totalReplacementValue ? `₦${portfolio.totalReplacementValue.toLocaleString()}` : '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Sites</span><span className="font-medium">{portfolio?.siteCount ?? '—'}</span></div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Alerts</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Active WOs</span><span className="font-medium">{(portfolio as any)?.alerts?.activeWorkOrders ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Overdue PM</span><span className="font-medium">{(portfolio as any)?.alerts?.overduePMTasks ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Unassigned WOs</span><span className="font-medium">{(portfolio as any)?.alerts?.unassignedWorkOrders ?? '—'}</span></div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Efficiency</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">First-time Fix</span><span className="font-medium">{kpis?.firstTimeFix ? `${kpis.firstTimeFix.value}%` : '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Cost/Asset</span><span className="font-medium">{kpis?.costPerAsset?.costPerAsset ? `₦${kpis.costPerAsset.costPerAsset.toLocaleString()}` : '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Backlog SLA Breached</span><span className={`font-medium ${(kpis?.backlog?.slaBreached ?? 0) > 0 ? 'text-red-600' : ''}`}>{kpis?.backlog?.slaBreached ?? 0}</span></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Work Order Trends</h2>
        {trends.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={trends} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="total" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Total" />
              <Bar dataKey="completed" fill="#10b981" radius={[4, 4, 0, 0]} name="Completed" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-400 text-sm py-10 text-center">No trend data available yet</p>
        )}
      </div>
    </div>
  );
}
