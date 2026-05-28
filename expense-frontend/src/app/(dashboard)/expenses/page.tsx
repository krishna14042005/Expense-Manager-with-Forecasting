'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

interface Expense {
  id: string;
  amount: number;
  category: string;
  type: 'income' | 'expense';
  date: string;
  note?: string;
}

const CATEGORIES = ['Food','Rent','Travel','Shopping','Entertainment','Healthcare','Education','Utilities','Salary','Investment','Other'];

const emptyForm = {
  amount: '',
  category: 'Food',
  type: 'expense' as 'income' | 'expense',
  date: new Date().toISOString().split('T')[0],
  note: '',
};

export default function ExpensesPage() {
  const [expenses, setExpenses]         = useState<Expense[]>([]);
  const [loading, setLoading]           = useState(true);
  const [showModal, setShowModal]       = useState(false);
  const [editing, setEditing]           = useState<Expense | null>(null);
  const [filterType, setFilterType]     = useState<'all'|'income'|'expense'>('all');
  const [filterCat, setFilterCat]       = useState('all');
  const [form, setForm]                 = useState(emptyForm);

  useEffect(() => { fetchExpenses(); }, []);

  const fetchExpenses = async () => {
    try {
      const res  = await fetch('/api/expenses', { credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        // Spring Boot returns 'id', Mongo returned '_id' — normalise both
        setExpenses(data.expenses.map((e: any) => ({ ...e, id: e.id ?? e._id })));
      }
    } catch { toast.error('Failed to fetch expenses'); }
    finally  { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) {
      toast.error('Please enter a valid amount'); return;
    }
    try {
      const url    = editing ? `/api/expenses?id=${editing.id}` : '/api/expenses';
      const method = editing ? 'PUT' : 'POST';
      const res    = await fetch(url, {
        method, credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, amount: parseFloat(form.amount), date: new Date(form.date).toISOString() }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editing ? 'Transaction updated!' : 'Transaction added!');
        closeModal();
        fetchExpenses();
      } else {
        toast.error(data.message || 'Failed to save');
      }
    } catch { toast.error('Failed to save transaction'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this transaction?')) return;
    try {
      const res  = await fetch(`/api/expenses?id=${id}`, { method: 'DELETE', credentials: 'include' });
      const data = await res.json();
      if (data.success) { toast.success('Deleted!'); fetchExpenses(); }
      else toast.error('Failed to delete');
    } catch { toast.error('Failed to delete'); }
  };

  const openEdit = (exp: Expense) => {
    setEditing(exp);
    setForm({ amount: exp.amount.toString(), category: exp.category, type: exp.type, date: exp.date.split('T')[0], note: exp.note || '' });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditing(null); setForm(emptyForm); };

  const filtered = expenses.filter(e =>
    (filterType === 'all' || e.type === filterType) &&
    (filterCat  === 'all' || e.category === filterCat)
  );

  const totalIncome  = filtered.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0);
  const totalExpense = filtered.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="spinner" /></div>;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Expenses</h1>
          <p className="text-slate-400 mt-2">Manage your income and expenses</p>
        </div>
        <button
          onClick={() => { setEditing(null); setForm(emptyForm); setShowModal(true); }}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/50"
        >
          <Plus size={20} /> Add Transaction
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <p className="text-slate-400 text-sm mb-2">Total Income</p>
          <p className="text-3xl font-bold text-green-400">${totalIncome.toFixed(2)}</p>
        </div>
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <p className="text-slate-400 text-sm mb-2">Total Expense</p>
          <p className="text-3xl font-bold text-red-400">${totalExpense.toFixed(2)}</p>
        </div>
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <p className="text-slate-400 text-sm mb-2">Net Balance</p>
          <p className={`text-3xl font-bold ${totalIncome - totalExpense >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
            ${(totalIncome - totalExpense).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={20} className="text-slate-400" />
          <h2 className="text-lg font-semibold">Filters</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2">Type</label>
            <select value={filterType} onChange={e => setFilterType(e.target.value as any)}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-blue-500">
              <option value="all">All Transactions</option>
              <option value="income">Income Only</option>
              <option value="expense">Expense Only</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-2">Category</label>
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-blue-500">
              <option value="all">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-xl font-semibold">Transactions</h2>
          <p className="text-slate-400 text-sm mt-1">{filtered.length} transaction{filtered.length !== 1 ? 's' : ''}</p>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-400">No transactions found</p>
            <button onClick={() => setShowModal(true)} className="mt-4 text-blue-400 hover:text-blue-300 font-semibold">
              Add your first transaction
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-700/50">
                <tr>
                  {['Date','Category','Note','Type','Amount','Actions'].map(h => (
                    <th key={h} className={`px-6 py-4 text-sm font-semibold text-slate-300 ${h === 'Amount' || h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {filtered.map(exp => (
                  <tr key={exp.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-300">{format(new Date(exp.date), 'MMM dd, yyyy')}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">{exp.category}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400 max-w-xs truncate">{exp.note || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${exp.type === 'income' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                        {exp.type}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-right font-semibold ${exp.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                      {exp.type === 'income' ? '+' : '-'}${exp.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(exp)} className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg transition-colors"><Edit2 size={16} /></button>
                        <button onClick={() => handleDelete(exp.id)} className="p-2 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 max-w-md w-full p-6 animate-slide-up">
            <h2 className="text-2xl font-bold mb-6">{editing ? 'Edit Transaction' : 'Add Transaction'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Amount</label>
                <input type="number" step="0.01" value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00" required />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['expense','income'] as const).map(t => (
                    <button key={t} type="button" onClick={() => setForm({ ...form, type: t })}
                      className={`px-4 py-3 rounded-xl font-semibold transition-all ${form.type === t ? (t === 'expense' ? 'bg-red-500 text-white' : 'bg-green-500 text-white') : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-blue-500">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-blue-500" required />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Note (Optional)</label>
                <textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-blue-500"
                  rows={3} placeholder="Add a note..." />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={closeModal}
                  className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-semibold transition-all">Cancel</button>
                <button type="submit"
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/50">
                  {editing ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
