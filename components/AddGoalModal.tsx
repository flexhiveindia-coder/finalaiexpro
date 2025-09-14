import React, { useState } from 'react';
import { Goal } from '../types';
import { XMarkIcon } from './Icons';

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddGoal: (goal: Omit<Goal, 'id'|'currentAmount'>) => void;
}

export const AddGoalModal: React.FC<AddGoalModalProps> = ({ isOpen, onClose, onAddGoal }) => {
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(targetAmount);
    if (!name || isNaN(parsedAmount) || parsedAmount <= 0) {
        alert("Please provide a valid name and a positive target amount.");
        return;
    };
    onAddGoal({
      name,
      targetAmount: parsedAmount,
    });
    onClose();
    setName('');
    setTargetAmount('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 dark:bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden transform transition-all duration-300 scale-95 opacity-0 animate-scale-in">
        <div className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Add New Goal</h2>
                <button onClick={onClose} className="p-1 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    <XMarkIcon className="w-6 h-6"/>
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" placeholder="Goal Name (e.g., New Laptop)" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition" required />
                <input type="number" step="0.01" placeholder="Target Amount" value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition" required />
                
                <div className="flex justify-end pt-4">
                    <button type="submit" className="px-6 py-3 bg-brand-light text-white font-semibold rounded-lg shadow-lg hover:bg-brand-dark transform hover:-translate-y-0.5 transition-all duration-200">Add Goal</button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
};