'use client';

import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, Tooltip, Legend, Filler,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

export default function ForecastPage() {
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => { fetchForecast(); }, []);

  const fetchForecast = async () => {
    try {
      const res  = await fetch('/api/forecast', { credentials: 'include' });
      const data = await res.json();
      if (data.success) setForecast(data);
    } catch (e) { console.error(e); }
    finally     { setLoading(false); }
  };

  if (loading) return <div className="flex justify-center items-center min-h-screen"><div className="spinner" /></div>;

  const prediction     = forecast?.forecast || {};
  const historicalData = forecast?.historicalData || [];

  const labels = [...historicalData.map((d: any) => d.month), 'Prediction'];

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Historical Expense',
        data: [...historicalData.map((d: any) => d.total), null],
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99,102,241,0.2)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Predicted Expense',
        data: [...historicalData.map(() => null), prediction.predictedAmount || 0],
        borderColor: '#ec4899',
        borderDash: [5, 5],
        tension: 0.4,
        pointRadius: 6,
        pointBackgroundColor: '#ec4899',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1' } },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#f1f5f9',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1,
        callbacks: { label: (ctx: any) => `${ctx.dataset.label}: $${(ctx.parsed.y || 0).toFixed(2)}` },
      },
    },
    scales: {
      y: { ticks: { color: '#cbd5e1', callback: (v: any) => '$' + v }, grid: { color: 'rgba(148,163,184,0.1)' } },
      x: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148,163,184,0.1)' } },
    },
  };

  const confidenceColor = prediction.confidence === 'high' ? 'text-green-400' : prediction.confidence === 'medium' ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="animate-fade-in p-6 space-y-8">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Expense Forecast</h1>
        <p className="text-slate-400 mt-2">Predicted spending based on your historical data</p>
      </div>

      {/* Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <p className="text-slate-400 mb-2 text-sm">Predicted Next Month</p>
          <h2 className="text-3xl font-bold text-blue-400">${(prediction.predictedAmount || 0).toFixed(2)}</h2>
        </div>
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <p className="text-slate-400 mb-2 text-sm">Historical Average</p>
          <h2 className="text-3xl font-bold text-green-400">${(prediction.historicalAverage || 0).toFixed(2)}</h2>
        </div>
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <p className="text-slate-400 mb-2 text-sm">Confidence</p>
          <h2 className={`text-3xl font-bold capitalize ${confidenceColor}`}>{prediction.confidence || 'low'}</h2>
          <p className="text-slate-500 text-xs mt-1">
            {prediction.confidence === 'high' ? '8+ months of data' : prediction.confidence === 'medium' ? '4–7 months of data' : '< 4 months of data'}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
        <h2 className="text-xl font-semibold mb-4">Expense Trend & Prediction</h2>
        {historicalData.length === 0 ? (
          <div className="h-80 flex items-center justify-center text-slate-400">
            Not enough data for a forecast yet. Add more expenses!
          </div>
        ) : (
          <div className="h-80">
            <Line data={chartData} options={chartOptions as any} />
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
        <h2 className="text-xl font-semibold mb-4">Monthly Expense Data</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-700 text-slate-400">
              <tr>
                <th className="py-3 pr-8">Month</th>
                <th className="py-3">Total Expense</th>
              </tr>
            </thead>
            <tbody>
              {historicalData.length === 0 && (
                <tr><td colSpan={2} className="py-8 text-center text-slate-500">No expense data available</td></tr>
              )}
              {historicalData.map((item: any, i: number) => (
                <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors">
                  <td className="py-3 pr-8 text-slate-300">{item.month}</td>
                  <td className="py-3 font-semibold text-red-400">${item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
