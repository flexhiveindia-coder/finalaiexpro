export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  tags?: string[];
  receiptImageUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
}

export interface UserProfile {
    uid: string;
    name: string;
    email: string;
    phone?: string;
}

export interface Notification {
  id: string;
  message: string;
  date: string;
  read: boolean;
  type: 'alert' | 'info';
}

export type View = 'dashboard' | 'transactions' | 'goals-budgets' | 'settings' | 'about' | 'login' | 'register';