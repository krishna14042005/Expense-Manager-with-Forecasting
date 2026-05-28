'use client';

import { useEffect, useState } from 'react';
import { Pie, Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Filler,
} from 'chart.js';
import { TrendingUp, TrendingDown, DollarSign, Calendar } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Filler);

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#14b8a6','#f97316','#06b6d4','#84cc16'];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    fetch('/api/analytics', { credentials: 'include' })
      .then(r => r.json())
      .then(d => { if (d.success) setAnalytics(d); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="spinner" /></div>;

  const catKeys   = Object.keys(analytics?.categoryBreakdown || {});
  const catVals   = Object.values(analytics?.categoryBreakdown || {}) as number[];
  const catTotal  = catVals.reduce((a, b) => a + b, 0);

  const categoryData = {
    labels: catKeys,
    datasets: [{ data: catVals, backgroundColor: COLORS, borderColor: '#1e293b', borderWidth: 2 }],
  };

  const incomeVsExpenseData = {
    labels: ['Current Month'],
    datasets: [
      { label: 'Income',  data: [analytics?.summary?.totalIncome  || 0], backgroundColor: '#10b981' },
      { label: 'Expense', data: [analytics?.summary?.totalExpense || 0], backgroundColor: '#ef4444' },
    ],
  };

  const chartOptions: any = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { color: '#cbd5e1', padding: 15 } },
      tooltip: {
        backgroundColor: '#1e293b', titleColor: '#f1f5f9', bodyColor: '#cbd5e1',
        borderColor: '#334155', borderWidth: 1, padding: 12,
        callbacks: { label: (ctx: any) => `${ctx.dataset.label || ''}: $${(ctx.parsed.y ?? ctx.parsed).toFixed(2)}` },
      },
    },
    scales: {
      y: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148,163,184,0.1)' } },
      x: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148,163,184,0.1)' } },
    },
  };

  const pieOptions: any = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { color: '#cbd5e1', padding: 15 } },
      tooltip: {
        backgroundColor: '#1e293b', titleColor: '#f1f5f9', bodyColor: '#cbd5e1',
        borderColor: '#334155', borderWidth: 1, padding: 12,
        callbacks: {
          label: (ctx: any) => {
            const pct = catTotal > 0 ? ((ctx.parsed / catTotal) * 100).toFixed(1) : '0';
            return `${ctx.label}: $${ctx.parsed.toFixed(2)} (${pct}%)`;
          },
        },
      },
    },
  };

  const topCategories = Object.entries(analytics?.categoryBreakdown || {})
    .sort(([, a]: any, [, b]: any) => b - a)
    .slice(0, 5) as [string, number][];

  const summary = analytics?.summary || {};

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Analytics</h1>
        <p className="text-slate-400 mt-2">Visualize your spending patterns and trends</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Income',  value: `$${summary.totalIncome  || 0}`, icon: TrendingUp,  color: 'green',  hoverBorder: 'hover:border-green-500'  },
          { label: 'Total Expense', value: `$${summary.totalExpense || 0}`, icon: TrendingDown, color: 'red',    hoverBorder: 'hover:border-red-500'    },
          { label: 'Balance',       value: `$${summary.balance      || 0}`, icon: DollarSign,  color: 'blue',   hoverBorder: 'hover:border-blue-500'   },
          { label: 'Savings Rate',  value: `${summary.savingsRate   || 0}%`, icon: Calendar,   color: 'purple', hoverBorder: 'hover:border-purple-500' },
        ].map(({ label, value, icon: Icon, color, hoverBorder }) => (
          <div key={label} className={`bg-slate-800 rounded-2xl p-6 border border-slate-700 ${hoverBorder} transition-all`}>
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-sm">{label}</span>
              <Icon className={`w-6 h-6 text-${color}-500`} />
            </div>
            <p className={`text-3xl font-bold text-${color}-400`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <h2 className="text-xl font-semibold mb-6">Spending by Category</h2>
          <div className="h-80">
            {catKeys.length > 0
              ? <Pie data={categoryData} options={pieOptions} />
              : <div className="h-full flex items-center justify-center text-slate-400">No data available</div>}
          </div>
        </div>

        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <h2 className="text-xl font-semibold mb-6">Income vs Expense</h2>
          <div className="h-80">
            <Bar data={incomeVsExpenseData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Top Categories */}
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h2 className="text-xl font-semibold mb-6">Top Spending Categories</h2>
        <div className="space-y-4">
          {topCategories.length > 0 ? topCategories.map(([cat, amount], i) => {
            const pct = catTotal > 0 ? ((amount / catTotal) * 100).toFixed(1) : '0';
            return (
              <div key={cat} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-slate-600">#{i + 1}</span>
                    <span className="font-semibold">{cat}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg">${amount.toFixed(2)}</div>
                    <div className="text-sm text-slate-400">{pct}%</div>
                  </div>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          }) : (
            <div className="text-center py-8 text-slate-400">No spending data available</div>
          )}
        </div>
      </div>
    </div>
  );
}
