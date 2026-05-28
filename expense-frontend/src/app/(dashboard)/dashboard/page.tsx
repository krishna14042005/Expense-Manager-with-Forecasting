'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/analytics', { credentials: 'include' });
      const data = await res.json();
      if (data.success) setAnalytics(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fmt = (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"><div className="spinner" /></div>;
  }

  const chartData = {
    labels: Object.keys(analytics?.categoryBreakdown || {}),
    datasets: [{
      data: Object.values(analytics?.categoryBreakdown || {}),
      backgroundColor: ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#14b8a6','#f97316','#06b6d4','#84cc16'],
      borderWidth: 1,
    }],
  };

  const totalIncome   = analytics?.summary?.totalIncome   || 0;
  const totalExpense  = analytics?.summary?.totalExpense  || 0;
  const balance       = analytics?.summary?.balance       || 0;
  const savingsRate   = analytics?.summary?.savingsRate   || 0;

  return (
    <div className="animate-fade-in p-6">
      <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-green-500 transition-all overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 text-sm">Total Income</span>
            <TrendingUp className="w-6 h-6 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-green-400 truncate">${fmt(totalIncome)}</p>
        </div>

        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-red-500 transition-all overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 text-sm">Total Expense</span>
            <TrendingDown className="w-6 h-6 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-red-400 truncate">${fmt(totalExpense)}</p>
        </div>

        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-blue-500 transition-all overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 text-sm">Balance</span>
            <Wallet className="w-6 h-6 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-blue-400 truncate">${fmt(balance)}</p>
        </div>

        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-purple-500 transition-all overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 text-sm">Savings Rate</span>
            <PiggyBank className="w-6 h-6 text-purple-500" />
          </div>
          <p className="text-3xl font-bold text-purple-400 truncate">{Number(savingsRate).toFixed(2)}%</p>
        </div>
      </div>

      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h2 className="text-2xl font-bold mb-6">Category Breakdown</h2>
        {Object.keys(analytics?.categoryBreakdown || {}).length > 0 ? (
          <div className="max-w-md mx-auto">
            <Pie data={chartData} />
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400">
            <p className="text-lg">No expense data yet.</p>
            <p className="text-sm mt-2">Add some transactions to see your breakdown.</p>
          </div>
        )}
      </div>
    </div>
  );
}
