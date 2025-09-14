import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Transaction, Category } from '../types';
import { geminiService } from '../services/geminiService';
import { SparklesIcon, CameraIcon, XMarkIcon } from './Icons';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  categories: Category[];
}

const UILoader: React.FC = () => (
  <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 flex items-center justify-center backdrop-blur-sm z-10">
    <div className="w-10 h-10 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ isOpen, onClose, onAddTransaction, categories }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = useCallback(() => {
      setDescription('');
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      setReceiptImage(null);
  }, []);

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!description || !date || isNaN(parsedAmount) || parsedAmount <= 0) {
        alert("Please fill in all fields. Amount must be a positive number.");
        return;
    };

    setIsAiLoading(true);
    try {
      let expenseCategory = 'Other'; // Default category
      const suggestedCategory = await geminiService.categorizeExpense(description, categories.map(c => c.name));
      if (suggestedCategory) {
        expenseCategory = suggestedCategory;
      }
      
      const newTransaction: Omit<Transaction, 'id'> = {
        description,
        amount: parsedAmount,
        category: expenseCategory,
        date,
      };

      if (receiptImage) {
        newTransaction.receiptImageUrl = receiptImage;
      }
      
      onAddTransaction(newTransaction);
      handleClose();

    } catch (error) {
      console.error("Error auto-categorizing on submit:", error);
      // Fallback to adding with a default category
      const fallbackTransaction: Omit<Transaction, 'id'> = {
        description,
        amount: parsedAmount,
        category: 'Other',
        date,
      };
      if (receiptImage) {
        fallbackTransaction.receiptImageUrl = receiptImage;
      }
      onAddTransaction(fallbackTransaction);
      handleClose();
    } finally {
        setIsAiLoading(false);
    }
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setReceiptImage(reader.result as string);
        handleReceiptScan(base64String, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReceiptScan = async (base64Image: string, mimeType: string) => {
    setIsAiLoading(true);
    try {
      const result = await geminiService.scanReceipt(base64Image, mimeType);
      if (result) {
        setDescription(result.merchant || description);
        setAmount(result.amount?.toString() || amount);
        setDate(result.date || date);
      }
    } finally {
      setIsAiLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 dark:bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden transform transition-all duration-300 scale-95 opacity-0 animate-scale-in">
        {isAiLoading && <UILoader />}
        <div className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Add Expense</h2>
                <button onClick={handleClose} className="p-1 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    <XMarkIcon className="w-6 h-6"/>
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition" required />
                <input type="number" step="0.01" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition" required />
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition" required />

                <div>
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full flex items-center justify-center p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        <CameraIcon className="w-5 h-5 mr-2" />
                        <span>Scan Receipt</span>
                    </button>
                    {receiptImage && <img src={receiptImage} alt="Receipt preview" className="mt-4 rounded-lg max-h-40 mx-auto" />}
                </div>

                <div className="flex justify-end pt-4">
                    <button type="submit" className="px-6 py-3 bg-brand-light text-white font-semibold rounded-lg shadow-lg hover:bg-brand-dark transform hover:-translate-y-0.5 transition-all duration-200">Add Expense</button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
};