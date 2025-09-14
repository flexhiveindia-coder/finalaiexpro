import React, { useState, useEffect } from 'react';
import { Transaction, Budget, Category } from '../types';
import { SparklesIcon } from './Icons';
import { geminiService } from '../services/geminiService';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency } from '../utils/formatting';

const InteractiveCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
    const [style, setStyle] = useState({});

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - left) / width - 0.5;
        const y = (e.clientY - top) / height - 0.5;
        const rotateX = y * -10;
        const rotateY = x * 10;
        setStyle({
            transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`,
            transition: 'transform 0.1s ease-out'
        });
    };

    const handleMouseLeave = () => {
        setStyle({
            transform: 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)',
            transition: 'transform 0.5s ease-in-out'
        });
    };

    return (
        <div 
            className={`bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg ${className}`}
            style={style}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            {children}
        </div>
    );
};


const SummaryCard: React.FC<{ title: string; value: string; }> = ({ title, value }) => (
    <InteractiveCard>
        <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</h3>
        <p className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{value}</p>
    </InteractiveCard>
);

const SpendingChart: React.FC<{ data: {name: string, value: number, color: string}[] }> = ({ data }) => {
    return (
        <InteractiveCard className="h-80 flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Spending by Category</h3>
            {data.length > 0 ? (
                <div className="flex-grow">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                                {data.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                            </Pie>
                            <Tooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.8)', border: 'none', borderRadius: '0.5rem' }}/>
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <div className="flex-grow flex items-center justify-center text-slate-500 dark:text-slate-400">Add some expenses to see your chart.</div>
            )}
        </InteractiveCard>
    );
};

const RecentTransactions: React.FC<{ transactions: Transaction[], categories: Category[] }> = ({ transactions, categories }) => {
    const getCategoryColor = (categoryName: string) => {
        return categories.find(c => c.name === categoryName)?.color || '#9ca3af';
    };

    return (
        <InteractiveCard>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Recent Transactions</h3>
            <div className="space-y-4 max-h-64 overflow-y-auto">
                {transactions.length > 0 ? transactions.slice(0, 5).map(t => (
                    <div key={t.id} className="flex justify-between items-center">
                        <div className="flex items-center">
                            <div className="w-2 h-10 rounded-full mr-3 flex-shrink-0" style={{ backgroundColor: getCategoryColor(t.category) }}></div>
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">{t.description}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{t.category}</p>
                            </div>
                        </div>
                        <p className="font-bold text-red-500 dark:text-red-400">-{formatCurrency(t.amount)}</p>
                    </div>
                )) : <div className="text-center py-8 text-slate-500 dark:text-slate-400">No recent transactions.</div> }
            </div>
        </InteractiveCard>
    );
};

const AIInsights: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
  const [insights, setInsights] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
        setIsLoading(true);
        setInsights('');
        try {
            const stream = await geminiService.getSpendingInsightsStream(transactions);
            for await (const chunk of stream) {
                // FIX: Use chunk.text to get the text from the streamed chunk.
                setInsights(prev => prev + chunk.text);
            }
        } catch (error) {
            setInsights("Sorry, couldn't fetch insights at this moment.");
        } finally {
            setIsLoading(false);
        }
    };
    fetchInsights();
  }, [transactions]);

  return (
    <InteractiveCard>
      <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2 flex items-center">
        <SparklesIcon className="w-5 h-5 mr-2 text-brand-light" />
        AI Spending Insights
      </h3>
      <div className="text-sm text-slate-600 dark:text-slate-300 min-h-[6rem] whitespace-pre-wrap">
        {isLoading && !insights ? <div className="animate-pulse space-y-2">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
        </div> : insights}
      </div>
    </InteractiveCard>
  );
};

export const Dashboard: React.FC<{ transactions: Transaction[], budgets: Budget[], categories: Category[] }> = ({ transactions, budgets, categories }) => {
    const totalSpent = transactions.reduce((sum, t) => sum + t.amount, 0);
    const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);

    const spendingByCategory = categories.map(cat => ({
        name: cat.name,
        value: transactions.filter(t => t.category === cat.name).reduce((sum, t) => sum + t.amount, 0),
        color: cat.color
    })).filter(c => c.value > 0);

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8">
            
            {transactions.length === 0 && (
                <InteractiveCard>
                    <div className="text-center py-8">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Welcome to Aiexpro!</h2>
                        <p className="text-slate-500 dark:text-slate-400">You haven't added any expenses yet. Click the "+ Add Expense" button to get started.</p>
                    </div>
                </InteractiveCard>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <SummaryCard title="Total Spent (Month)" value={formatCurrency(totalSpent)} />
                <SummaryCard title="Total Budget" value={formatCurrency(totalBudget)} />
                <SummaryCard title="Transactions" value={`${transactions.length}`} />
                <SummaryCard title="Savings Rate" value="--" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <SpendingChart data={spendingByCategory} />
                </div>
                <RecentTransactions transactions={transactions} categories={categories} />
            </div>

            <AIInsights transactions={transactions} />
        </div>
    );
};