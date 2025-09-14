import React, { useState } from 'react';
import type { Goal, Budget, Transaction, Category } from '../types';
import { formatCurrency } from '../utils/formatting';
import { SparklesIcon } from './Icons';
import { geminiService } from '../services/geminiService';
import { AddGoalModal } from './AddGoalModal';
import { AddBudgetModal } from './AddBudgetModal';


const ProgressBar: React.FC<{ value: number; max: number; }> = ({ value, max }) => {
    const percentage = max > 0 ? (value / max) * 100 : 0;
    return (
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
            <div className="bg-brand-light h-2.5 rounded-full" style={{ width: `${Math.min(percentage, 100)}%` }}></div>
        </div>
    );
};

const InteractiveCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <div className={`bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg ${className}`}>
        {children}
    </div>
);


export const GoalsAndBudgetsPage: React.FC<{ 
    goals: Goal[], 
    budgets: Budget[], 
    transactions: Transaction[], 
    categories: Category[],
    onAddGoal: (goal: Omit<Goal, 'id'|'currentAmount'>) => void,
    onAddBudget: (budget: Omit<Budget, 'id'|'spent'>) => void
}> = ({ goals, budgets, transactions, categories, onAddGoal, onAddBudget }) => {
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
    const [aiSuggestion, setAiSuggestion] = useState<{ goalName: string; targetAmount: number; justification: string } | null>(null);
    const [aiBudgets, setAiBudgets] = useState<{ category: string; recommendedLimit: number; }[] | null>(null);
    const [isAiLoading, setIsAiLoading] = useState(false);
    
    // Calculate spent amount for each budget
    const budgetsWithSpent = budgets.map(budget => {
        const spent = transactions
            .filter(t => t.category === budget.category)
            .reduce((sum, t) => sum + t.amount, 0);
        return { ...budget, spent };
    });

    const handleGetGoalSuggestion = async () => {
        setIsAiLoading(true);
        setAiSuggestion(null);
        try {
            const suggestion = await geminiService.getAIGoalSuggestion(transactions);
            setAiSuggestion(suggestion);
        } finally {
            setIsAiLoading(false);
        }
    };
    
    const handleGetBudgetRecommendations = async () => {
        setIsAiLoading(true);
        setAiBudgets(null);
        try {
            const recommendations = await geminiService.getAIBudgetRecommendations(transactions, categories);
            setAiBudgets(recommendations);
        } finally {
            setIsAiLoading(false);
        }
    };
    
    const handleAddSuggestedGoal = () => {
        if (aiSuggestion) {
            onAddGoal({ name: aiSuggestion.goalName, targetAmount: aiSuggestion.targetAmount });
            setAiSuggestion(null);
        }
    };
    
    const handleAddSuggestedBudget = (budget: {category: string, recommendedLimit: number}) => {
        onAddBudget({ category: budget.category, limit: budget.recommendedLimit });
        setAiBudgets(current => current?.filter(b => b.category !== budget.category) || null);
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8">
            <AddGoalModal isOpen={isGoalModalOpen} onClose={() => setIsGoalModalOpen(false)} onAddGoal={onAddGoal} />
            <AddBudgetModal isOpen={isBudgetModalOpen} onClose={() => setIsBudgetModalOpen(false)} onAddBudget={onAddBudget} categories={categories} />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Goals Section */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Savings Goals</h2>
                        <button onClick={() => setIsGoalModalOpen(true)} className="px-4 py-2 bg-brand-light text-white font-semibold rounded-lg shadow-md hover:bg-brand-dark transition-colors">+ Add Goal</button>
                    </div>
                    <div className="space-y-4">
                        {goals.map(goal => (
                            <InteractiveCard key={goal.id}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">{goal.name}</span>
                                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}</span>
                                </div>
                                <ProgressBar value={goal.currentAmount} max={goal.targetAmount} />
                            </InteractiveCard>
                        ))}
                        {goals.length === 0 && <p className="text-center text-slate-500 dark:text-slate-400 py-4">No goals set yet.</p>}
                    </div>
                     <InteractiveCard className="mt-6">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2 flex items-center"><SparklesIcon className="w-5 h-5 mr-2 text-brand-light" /> AI Goal Suggestion</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Let AI suggest a new savings goal based on your spending.</p>
                        <button onClick={handleGetGoalSuggestion} disabled={isAiLoading || transactions.length < 5} className="w-full p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-brand-light dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            {isAiLoading ? 'Analyzing...' : 'Suggest a Goal'}
                        </button>
                        {transactions.length < 5 && <p className="text-xs text-center mt-2 text-slate-500">Add at least 5 transactions to enable suggestions.</p>}
                        {aiSuggestion && (
                            <div className="mt-4 p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                                <p className="font-semibold">{aiSuggestion.goalName} - {formatCurrency(aiSuggestion.targetAmount)}</p>
                                <p className="text-sm text-slate-600 dark:text-slate-300">{aiSuggestion.justification}</p>
                                <button onClick={handleAddSuggestedGoal} className="mt-2 text-sm font-bold text-brand-light hover:underline">Add this goal</button>
                            </div>
                        )}
                    </InteractiveCard>
                </div>
                
                {/* Budgets Section */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Monthly Budgets</h2>
                        <button onClick={() => setIsBudgetModalOpen(true)} className="px-4 py-2 bg-brand-light text-white font-semibold rounded-lg shadow-md hover:bg-brand-dark transition-colors">+ Add Budget</button>
                    </div>
                    <div className="space-y-4">
                        {budgetsWithSpent.map(budget => (
                            <InteractiveCard key={budget.id}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">{budget.category}</span>
                                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}</span>
                                </div>
                                <ProgressBar value={budget.spent} max={budget.limit} />
                            </InteractiveCard>
                        ))}
                         {budgets.length === 0 && <p className="text-center text-slate-500 dark:text-slate-400 py-4">No budgets set yet.</p>}
                    </div>
                     <InteractiveCard className="mt-6">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2 flex items-center"><SparklesIcon className="w-5 h-5 mr-2 text-brand-light" /> AI Budget Recommendations</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Get budget recommendations for your top spending categories.</p>
                        <button onClick={handleGetBudgetRecommendations} disabled={isAiLoading || transactions.length < 10} className="w-full p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-brand-light dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            {isAiLoading ? 'Analyzing...' : 'Recommend Budgets'}
                        </button>
                        {transactions.length < 10 && <p className="text-xs text-center mt-2 text-slate-500">Add at least 10 transactions to enable recommendations.</p>}
                        {aiBudgets && (
                             <div className="mt-4 space-y-2">
                                {aiBudgets.map(b => (
                                    <div key={b.category} className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg flex justify-between items-center">
                                        <div>
                                            <p className="font-semibold">{b.category}</p>
                                            <p className="text-sm">Recommended: {formatCurrency(b.recommendedLimit)}</p>
                                        </div>
                                        <button onClick={() => handleAddSuggestedBudget(b)} className="text-sm font-bold text-brand-light hover:underline">Add</button>
                                    </div>
                                ))}
                             </div>
                        )}
                    </InteractiveCard>
                </div>
            </div>
        </div>
    );
};
