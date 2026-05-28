'use client';

import { useEffect, useState } from 'react';
import { Target, TrendingUp, AlertTriangle, CheckCircle, DollarSign, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BudgetPage() {
  const [budget, setBudget]           = useState<any>(null);
  const [loading, setLoading]         = useState(true);
  const [showModal, setShowModal]     = useState(false);
  const [budgetAmount, setBudgetAmount] = useState('');

  useEffect(() => { fetchBudget(); }, []);

  const fetchBudget = async () => {
    try {
      const res  = await fetch('/api/budget', { credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        setBudget(data);
        if (data.budget) setBudgetAmount(data.budget.monthlyLimit.toString());
      }
    } catch { toast.error('Failed to fetch budget'); }
    finally  { setLoading(false); }
  };

  const handleSetBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!budgetAmount || parseFloat(budgetAmount) <= 0) { toast.error('Enter a valid amount'); return; }
    try {
      const res  = await fetch('/api/budget', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ monthlyLimit: parseFloat(budgetAmount) }),
      });
      const data = await res.json();
      if (data.success) { toast.success('Budget updated!'); setShowModal(false); fetchBudget(); }
      else toast.error('Failed to update budget');
    } catch { toast.error('Failed to update budget'); }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="spinner" /></div>;

  const spending      = budget?.spending;
  const currentBudget = budget?.budget;
  const percentUsed   = spending?.percentUsed ? parseFloat(spending.percentUsed) : 0;

  const progressColor = percentUsed >= 100 ? 'bg-red-500' : percentUsed >= 90 ? 'bg-orange-500' : percentUsed >= 75 ? 'bg-yellow-500' : 'bg-green-500';
  const statusColor   = percentUsed >= 100 ? 'text-red-400 bg-red-500/10 border-red-500/20' : percentUsed >= 90 ? 'text-orange-400 bg-orange-500/10 border-orange-500/20' : percentUsed >= 75 ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' : 'text-green-400 bg-green-500/10 border-green-500/20';
  const statusMsg     = percentUsed >= 100 ? 'Budget Exceeded!' : percentUsed >= 90 ? 'Approaching Limit' : percentUsed >= 75 ? 'On Track' : 'Well Within Budget';
  const StatusIcon    = percentUsed >= 100 ? AlertTriangle : percentUsed >= 90 ? AlertTriangle : percentUsed >= 75 ? TrendingUp : CheckCircle;
  const iconColor     = percentUsed >= 100 ? 'text-red-400' : percentUsed >= 90 ? 'text-orange-400' : percentUsed >= 75 ? 'text-yellow-400' : 'text-green-400';

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Budget</h1>
          <p className="text-slate-400 mt-2">Set and track your monthly spending limits</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/50">
          <Edit2 size={20} /> {currentBudget ? 'Update Budget' : 'Set Budget'}
        </button>
      </div>

      {!currentBudget ? (
        <div className="bg-slate-800 rounded-2xl p-12 border border-slate-700 text-center">
          <Target className="w-16 h-16 text-blue-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">No Budget Set</h2>
          <p className="text-slate-400 mb-6">Set a monthly budget to start tracking your spending</p>
          <button onClick={() => setShowModal(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-semibold transition-all shadow-lg">
            Set Budget Now
          </button>
        </div>
      ) : (
        <>
          {/* Main Budget Card */}
          <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-2xl p-8 border border-blue-500/20 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div>
                <p className="text-slate-400 text-sm mb-2">Monthly Budget</p>
                <p className="text-4xl font-bold text-blue-400">${currentBudget.monthlyLimit.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm mb-2">Spent</p>
                <p className="text-4xl font-bold text-red-400">${(spending?.total || 0).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm mb-2">Remaining</p>
                <p className={`text-4xl font-bold ${(spending?.remaining ?? 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  ${Math.abs(spending?.remaining || 0).toFixed(2)}
                </p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Budget Usage</span>
                <span className="font-bold text-xl">{percentUsed.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-6 overflow-hidden">
                <div className={`h-full ${progressColor} transition-all duration-500`} style={{ width: `${Math.min(percentUsed, 100)}%` }} />
              </div>
            </div>
          </div>

          {/* Status */}
          <div className={`rounded-2xl p-6 border ${statusColor} mb-8`}>
            <div className="flex items-center gap-4">
              <StatusIcon className={`w-8 h-8 ${iconColor}`} />
              <div>
                <h3 className="text-xl font-bold mb-1">{statusMsg}</h3>
                <p className="text-slate-300">
                  {percentUsed >= 100 && `You've exceeded your budget by $${Math.abs(spending?.remaining || 0).toFixed(2)}`}
                  {percentUsed >= 90 && percentUsed < 100 && `You've used ${percentUsed.toFixed(1)}% of your monthly budget`}
                  {percentUsed >= 75 && percentUsed < 90 && `You're at ${percentUsed.toFixed(1)}% of your budget`}
                  {percentUsed < 75 && `You have $${(spending?.remaining || 0).toFixed(2)} remaining this month`}
                </p>
              </div>
            </div>
          </div>

          {/* Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
              <div className="flex items-center gap-3 mb-4">
                <DollarSign className="w-6 h-6 text-blue-400" />
                <h3 className="text-lg font-semibold">Daily Average</h3>
              </div>
              <p className="text-3xl font-bold text-blue-400 mb-2">
                ${((spending?.total || 0) / new Date().getDate()).toFixed(2)}
              </p>
              <p className="text-slate-400 text-sm">Spent per day this month</p>
            </div>
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-6 h-6 text-purple-400" />
                <h3 className="text-lg font-semibold">Projected End</h3>
              </div>
              <p className="text-3xl font-bold text-purple-400 mb-2">
                ${(((spending?.total || 0) / new Date().getDate()) * 30).toFixed(2)}
              </p>
              <p className="text-slate-400 text-sm">If spending continues at current rate</p>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
            <h3 className="text-lg font-semibold mb-4">💡 Budget Tips</h3>
            <div className="space-y-3 text-slate-300">
              {percentUsed >= 100 && <p>• Review your expenses and identify areas where you can cut back</p>}
              {percentUsed >= 90 && percentUsed < 100 && <p>• You&apos;re close to your limit. Consider postponing non-essential purchases</p>}
              {percentUsed < 75 && (
                <>
                  <p>• You&apos;re doing great! Keep up the good spending habits</p>
                  <p>• Consider saving or investing the remaining budget</p>
                </>
              )}
              <p>• Track your expenses daily to stay on top of your budget</p>
              <p>• Review and adjust your budget monthly based on your needs</p>
            </div>
          </div>
        </>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 max-w-md w-full p-6 animate-slide-up">
            <h2 className="text-2xl font-bold mb-6">{currentBudget ? 'Update Monthly Budget' : 'Set Monthly Budget'}</h2>
            <form onSubmit={handleSetBudget} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Monthly Budget Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">$</span>
                  <input type="number" step="0.01" value={budgetAmount} onChange={e => setBudgetAmount(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white text-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00" required />
                </div>
                <p className="text-slate-400 text-sm mt-2">Set a realistic monthly spending limit based on your income</p>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-semibold transition-all">Cancel</button>
                <button type="submit"
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/50">
                  {currentBudget ? 'Update' : 'Set Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
