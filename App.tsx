import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth } from './services/firebase';
import { firestoreService } from './services/firestoreService';

import { Dashboard } from './components/Dashboard';
import { TransactionsPage } from './components/TransactionsPage';
import { GoalsAndBudgetsPage } from './components/GoalsAndBudgetsPage';
import { SettingsPage } from './components/SettingsPage';
import { AboutPage } from './components/AboutPage';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { AddExpenseModal } from './components/AddExpenseModal';
import { AIReportModal } from './components/AIReportModal';

import {
  DashboardIcon, TransactionsIcon, GoalsIcon, SettingsIcon, InfoIcon, LogoutIcon, SparklesIcon, MenuIcon, PlusIcon
} from './components/Icons';
import AuroraBackground from './components/AuroraBackground';
import { ThemeToggle } from './components/ThemeToggle';
import type { View, Transaction, Goal, Budget, Category, UserProfile } from './types';

// Sidebar component
const Sidebar: React.FC<{ currentView: View; setView: (view: View) => void; onLogout: () => void, onLinkClick: () => void }> = ({ currentView, setView, onLogout, onLinkClick }) => {
  const navItems: { view: View; label: string; icon: React.FC<any> }[] = [
    { view: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
    { view: 'transactions', label: 'Transactions', icon: TransactionsIcon },
    { view: 'goals-budgets', label: 'Goals & Budgets', icon: GoalsIcon },
    { view: 'settings', label: 'Settings', icon: SettingsIcon },
    { view: 'about', label: 'About', icon: InfoIcon },
  ];
  
  const handleSetView = (view: View) => {
    setView(view);
    onLinkClick();
  }

  return (
    <aside className="w-64 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-r border-slate-200/50 dark:border-slate-800/50 flex-shrink-0 flex flex-col h-full">
      <div className="h-16 flex items-center justify-center border-b border-slate-200/50 dark:border-slate-800/50">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Aiexpro</h1>
      </div>
      <nav className="flex-grow p-4 space-y-2">
        {navItems.map(({ view, label, icon: Icon }) => (
          <button
            key={view}
            onClick={() => handleSetView(view)}
            className={`w-full flex items-center p-3 rounded-lg text-sm font-semibold transition-colors ${
              currentView === view
                ? 'bg-brand-light text-white shadow-md'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Icon className="w-5 h-5 mr-3" />
            {label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50">
        <button onClick={onLogout} className="w-full flex items-center p-3 rounded-lg text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
          <LogoutIcon className="w-5 h-5 mr-3" />
          Logout
        </button>
      </div>
    </aside>
  );
};

// Main App component
const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthView, setIsAuthView] = useState<'login' | 'register'>('login');
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isAddExpenseModalOpen, setAddExpenseModalOpen] = useState(false);
  const [isAIReportModalOpen, setAIReportModalOpen] = useState(false);
  
  // Real-time data subscriptions
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (!user) {
        // Clear all data on logout
        setUserProfile(null);
        setTransactions([]);
        setCategories([]);
        setGoals([]);
        setBudgets([]);
        setIsLoading(false);
      }
    });
    // Cleanup auth listener on component unmount
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (user) {
        setIsLoading(true);
        const unsubscribers = [
            firestoreService.subscribeToUserProfile(user.uid, setUserProfile),
            firestoreService.subscribeToTransactions(user.uid, setTransactions),
            firestoreService.subscribeToCategories(user.uid, setCategories),
            firestoreService.subscribeToGoals(user.uid, setGoals),
            firestoreService.subscribeToBudgets(user.uid, setBudgets)
        ];
        const timer = setTimeout(() => setIsLoading(false), 500);
        return () => {
            clearTimeout(timer);
            unsubscribers.forEach(unsubscribe => unsubscribe());
        };
    }
  }, [user]);

  const handleLogout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }, []);
  
  const handleAddTransaction = useCallback(async (transaction: Omit<Transaction, 'id'>) => {
    if(!user) return;
    try {
      await firestoreService.addTransaction(user.uid, transaction);
    } catch (error) {
      console.error("Error adding transaction:", error);
    }
  }, [user]);

  const handleAddGoal = useCallback(async (goal: Omit<Goal, 'id' | 'currentAmount'>) => {
    if (!user) return;
    try {
      await firestoreService.addGoal(user.uid, { ...goal, currentAmount: 0 });
    } catch (error) {
      console.error("Error adding goal:", error);
    }
  }, [user]);

  const handleAddBudget = useCallback(async (budget: Omit<Budget, 'id' | 'spent'>) => {
    if (!user) return;
    try {
      await firestoreService.addBudget(user.uid, { ...budget, spent: 0 });
    } catch (error) {
      console.error("Error adding budget:", error);
    }
  }, [user]);

  const handleProfileUpdate = useCallback(async (data: Partial<UserProfile>) => {
    if(!user) return;
    try {
        await firestoreService.updateUserProfile(user.uid, data);
    } catch (error) {
        console.error("Error updating profile:", error);
    }
  }, [user]);


  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard transactions={transactions} budgets={budgets} categories={categories} />;
      case 'transactions': return <TransactionsPage transactions={transactions} categories={categories} />;
      case 'goals-budgets': return <GoalsAndBudgetsPage goals={goals} budgets={budgets} transactions={transactions} categories={categories} onAddGoal={handleAddGoal} onAddBudget={handleAddBudget} />;
      case 'settings': return <SettingsPage user={userProfile} onProfileUpdate={handleProfileUpdate} />;
      case 'about': return <AboutPage />;
      default: return <Dashboard transactions={transactions} budgets={budgets} categories={categories} />;
    }
  };

  if (isLoading && !userProfile) { // Show loader on initial auth check or if user exists but profile hasn't loaded
    return <div className="fixed inset-0 bg-slate-100 dark:bg-slate-950 flex items-center justify-center"><div className="w-16 h-16 border-8 border-indigo-400 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 relative p-4">
        <AuroraBackground />
        {isAuthView === 'login' ? <LoginPage onSwitch={() => setIsAuthView('register')} /> : <RegisterPage onSwitch={() => setIsAuthView('login')} />}
      </main>
    );
  }

  return (
    <div className="h-screen w-full flex bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans overflow-hidden">
      <AuroraBackground />
      
      {/* Mobile Sidebar */}
      <div className={`fixed top-0 left-0 h-full z-40 transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:hidden`}>
        <Sidebar currentView={currentView} setView={setCurrentView} onLogout={handleLogout} onLinkClick={() => setSidebarOpen(false)} />
      </div>
      {isSidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden animate-fade-in-backdrop" onClick={() => setSidebarOpen(false)}></div>}

      {/* Desktop Sidebar */}
      <div className="hidden lg:block flex-shrink-0">
          <Sidebar currentView={currentView} setView={setCurrentView} onLogout={handleLogout} onLinkClick={() => {}}/>
      </div>
      
      <main className="flex-1 flex flex-col relative">
        <header className="h-16 flex-shrink-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200/50 dark:border-slate-800/50 flex justify-between items-center px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-600 dark:text-slate-300">
                <MenuIcon className="w-6 h-6" />
            </button>
            <h2 className="text-lg sm:text-xl font-semibold capitalize text-slate-700 dark:text-slate-200">{currentView.replace('-', ' & ')}</h2>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
              <button onClick={() => setAIReportModalOpen(true)} className="flex items-center gap-2 px-3 py-2 bg-indigo-100 dark:bg-indigo-900/50 text-xs sm:text-sm font-semibold text-brand-light dark:text-indigo-300 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors">
                  <SparklesIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">AI Reports</span>
              </button>
              <button 
                onClick={() => setAddExpenseModalOpen(true)} 
                className="hidden sm:flex items-center gap-1 px-3 py-2 bg-brand-light text-white font-semibold rounded-lg shadow-md hover:bg-brand-dark transition-colors disabled:opacity-50 text-xs sm:text-sm"
                disabled={isLoading}
              >
                  <PlusIcon className="w-4 h-4 sm:mr-1" />
                  <span className="hidden sm:inline">Add Expense</span>
              </button>
              <ThemeToggle />
          </div>
        </header>
        <div className="flex-1 overflow-y-auto">
          {renderView()}
        </div>
      </main>

      <button
        onClick={() => setAddExpenseModalOpen(true)}
        className="sm:hidden fixed bottom-6 right-6 z-20 bg-brand-light text-white p-4 rounded-full shadow-lg flex items-center justify-center transform hover:scale-110 transition-transform duration-200"
        aria-label="Add new expense"
        disabled={isLoading}
      >
        <PlusIcon className="w-6 h-6" />
      </button>

      <AddExpenseModal isOpen={isAddExpenseModalOpen} onClose={() => setAddExpenseModalOpen(false)} onAddTransaction={handleAddTransaction} categories={categories} />
      <AIReportModal isOpen={isAIReportModalOpen} onClose={() => setAIReportModalOpen(false)} transactions={transactions} />
    </div>
  );
};

export default App;