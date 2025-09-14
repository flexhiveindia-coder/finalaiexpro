import React, { useState, useMemo } from 'react';
import type { Transaction, Category } from '../types';
import { formatCurrency } from '../utils/formatting';

export const TransactionsPage: React.FC<{ transactions: Transaction[], categories: Category[] }> = ({ transactions, categories }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  const getCategoryColor = (categoryName: string) => {
    return categories.find(c => c.name === categoryName)?.color || '#9ca3af';
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const searchMatch = t.description.toLowerCase().includes(searchTerm.toLowerCase());
      const categoryMatch = filterCategory === 'all' || t.category === filterCategory;
      const minAmountMatch = !minAmount || t.amount >= parseFloat(minAmount);
      const maxAmountMatch = !maxAmount || t.amount <= parseFloat(maxAmount);
      return searchMatch && categoryMatch && minAmountMatch && maxAmountMatch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchTerm, filterCategory, minAmount, maxAmount]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm p-4 rounded-2xl shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
                type="text"
                placeholder="Search description..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition"
            />
            <select
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
                className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition"
            >
                <option value="all">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
            <input
                type="number"
                placeholder="Min amount"
                value={minAmount}
                onChange={e => setMinAmount(e.target.value)}
                className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition"
            />
            <input
                type="number"
                placeholder="Max amount"
                value={maxAmount}
                onChange={e => setMaxAmount(e.target.value)}
                className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition"
            />
        </div>
      </div>
      
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm rounded-2xl shadow-lg">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
          <thead className="bg-slate-50 dark:bg-slate-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Description</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Amount</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
            {filteredTransactions.length > 0 ? filteredTransactions.map(t => (
              <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{t.date}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{t.description}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{t.category}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-red-500 dark:text-red-400">-{formatCurrency(t.amount)}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan={4} className="text-center py-12 text-slate-500 dark:text-slate-400">
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {filteredTransactions.length > 0 ? filteredTransactions.map(t => (
          <div key={t.id} className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm rounded-xl shadow-lg p-4 flex items-center space-x-4 border-l-4" style={{ borderColor: getCategoryColor(t.category) }}>
            <div className="flex-grow">
              <div className="flex justify-between items-start">
                  <p className="font-bold text-slate-800 dark:text-white">{t.description}</p>
                  <p className="text-right font-bold text-red-500 dark:text-red-400 text-lg">-{formatCurrency(t.amount)}</p>
              </div>
              <div className="flex justify-between items-baseline mt-2">
                  <p className="text-xs px-2 py-1 rounded-full text-white" style={{ backgroundColor: getCategoryColor(t.category) }}>{t.category}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.date}</p>
              </div>
            </div>
          </div>
        )) : (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm rounded-2xl shadow-lg">
             No transactions found.
          </div>
        )}
      </div>

    </div>
  );
};