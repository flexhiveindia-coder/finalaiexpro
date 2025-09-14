import React, { useState, useEffect } from 'react';
import type { Transaction } from '../types';
import { geminiService } from '../services/geminiService';
import { SparklesIcon, XMarkIcon } from './Icons';
import type { GenerateContentResponse } from '@google/genai';

interface AIReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
}

const UILoader: React.FC<{text: string}> = ({text}) => (
    <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/60 flex flex-col items-center justify-center backdrop-blur-sm z-10 text-center p-4">
      <div className="w-10 h-10 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-slate-700 dark:text-slate-300 font-semibold">{text}</p>
    </div>
);

const reportCategories = [
  {
    category: 'Forecasting',
    reports: ['Spending Forecast', 'Financial Independence Forecaster', 'Retirement Savings Planner'],
  },
  {
    category: 'Detection & Analysis',
    reports: ['Subscription Detector', 'Anomaly Detection', 'Hidden Fees Finder', 'Vendor Analysis'],
  },
  {
    category: 'Optimization & Savings',
    reports: ['Budget Recommendation', 'Savings Finder', 'Subscription Cost Optimizer', 'Meal Plan Optimizer'],
  },
  {
    category: 'Health & Guidance',
    reports: ['Financial Health Score', 'Tax Helper (Indian Sections)', 'Emergency Fund Calculator', 'Contract Cancellation Helper'],
  },
   {
    category: 'Interactive Tools',
    reports: ["'What If' Scenario Modeling", 'Ask AI a Question'],
  },
];


export const AIReportModal: React.FC<AIReportModalProps> = ({ isOpen, onClose, transactions }) => {
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [reportContent, setReportContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSelectedReport(null);
      setReportContent('');
      setIsLoading(false);
    }
  }, [isOpen]);

  const handleGenerateReport = async (reportType: string) => {
    setSelectedReport(reportType);
    setIsLoading(true);
    setReportContent('');
    try {
        const stream = await geminiService.generateAIReport(reportType, transactions);
        for await (const chunk of stream) {
            // FIX: Use chunk.text to get the text from the streamed chunk.
            setReportContent(prev => prev + chunk.text);
        }
    } catch (error) {
      console.error(error);
      setReportContent('Sorry, there was an error generating the report.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 dark:bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-3xl relative overflow-hidden transform transition-all duration-300 scale-95 opacity-0 animate-scale-in">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
              <SparklesIcon className="w-6 h-6 mr-2 text-brand-light dark:text-brand-dark" />
              AI Reports
            </h2>
            <button onClick={onClose} className="p-1 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
              <XMarkIcon className="w-6 h-6"/>
            </button>
          </div>

          {!selectedReport ? (
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
              {reportCategories.map(({ category, reports }) => (
                <div key={category}>
                    <h3 className="font-semibold text-lg text-slate-600 dark:text-slate-300 mb-3">{category}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {reports.map((type) => (
                        <button
                        key={type}
                        onClick={() => handleGenerateReport(type)}
                        className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-left text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 hover:text-brand-light dark:hover:text-white transform hover:scale-[1.03] transition-all duration-200"
                        >
                        {type}
                        </button>
                    ))}
                    </div>
                </div>
              ))}
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-200">{selectedReport}</h3>
                <button onClick={() => setSelectedReport(null)} className="text-sm font-medium text-brand-light dark:text-brand-dark hover:underline">
                    &larr; Back to reports
                </button>
              </div>
              <div className="relative p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg min-h-[300px] max-h-[60vh] overflow-y-auto">
                {isLoading && <UILoader text={`Generating ${selectedReport}...`} />}
                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">{reportContent}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};