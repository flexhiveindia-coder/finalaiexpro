import React, { useState, useEffect } from 'react';
import { Budget, Category } from '../types';
import { XMarkIcon } from './Icons';

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBudget: (budget: Omit<Budget, 'id' | 'spent'>) => void;
  categories: Category[];
}

export const AddBudgetModal: React.FC<AddBudgetModalProps> = ({ isOpen, onClose, onAddBudget, categories }) => {
  const [category, setCategory] = useState(categories[0]?.name || '');
  const [limit, setLimit] = useState('');

  useEffect(() => {
    if (isOpen && categories.length > 0 && !category) {
        setCategory(categories[0].name);
    }
  }, [isOpen, categories, category]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedLimit = parseFloat(limit);
    if (!category || isNaN(parsedLimit) || parsedLimit < 0) {
        alert("Please select a category and enter a valid, non-negative limit.");
        return;
    };
    onAddBudget({
      category,
      limit: parsedLimit,
    });
    onClose();
    setCategory(categories[0]?.name || '');
    setLimit('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 dark:bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden transform transition-all duration-300 scale-95 opacity-0 animate-scale-in">
        <div className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Add New Budget</h2>
                <button onClick={onClose} className="p-1 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    <XMarkIcon className="w-6 h-6"/>
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition" required>
                    {categories.length === 0 && <option value="" disabled>No categories available</option>}
                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
                <input type="number" step="0.01" placeholder="Budget Limit" value={limit} onChange={(e) => setLimit(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition" required />
                
                <div className="flex justify-end pt-4">
                    <button type="submit" className="px-6 py-3 bg-brand-light text-white font-semibold rounded-lg shadow-lg hover:bg-brand-dark transform hover:-translate-y-0.5 transition-all duration-200">Add Budget</button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
};