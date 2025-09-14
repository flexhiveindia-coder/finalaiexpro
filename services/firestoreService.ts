import { db } from './firebase';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  query,
  orderBy,
  writeBatch,
  Timestamp,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';
import type { UserProfile, Transaction, Goal, Budget, Category } from '../types';

// Default categories to seed for a new user
const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
    { name: 'Groceries', color: '#4ade80' },
    { name: 'Dining Out', color: '#facc15' },
    { name: 'Transport', color: '#60a5fa' },
    { name: 'Shopping', color: '#f472b6' },
    { name: 'Utilities', color: '#34d399' },
    { name: 'Entertainment', color: '#c084fc' },
    { name: 'Health', color: '#fb923c' },
    { name: 'Education', color: '#2dd4bf' },
    { name: 'Rent', color: '#f87171' },
    { name: 'Other', color: '#9ca3af' },
];

export const firestoreService = {
  // --- User Profile ---
  createUserProfile: async (uid: string, name: string, email: string): Promise<void> => {
    try {
      const userDocRef = doc(db, 'users', uid);
      await setDoc(userDocRef, { name, email, createdAt: Timestamp.now() });
      
      const categoriesColRef = collection(db, 'users', uid, 'categories');
      const batch = writeBatch(db);
      DEFAULT_CATEGORIES.forEach(category => {
          const newCatRef = doc(categoriesColRef);
          batch.set(newCatRef, category);
      });
      await batch.commit();
    } catch (error) {
      console.error("Error creating user profile:", error);
      throw error;
    }
  },
  
  subscribeToUserProfile: (uid: string, callback: (profile: UserProfile | null) => void): Unsubscribe => {
    const userDocRef = doc(db, 'users', uid);
    return onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        callback({ uid, name: data.name, email: data.email, phone: data.phone } as UserProfile);
      } else {
        callback(null);
      }
    }, (error) => {
        console.error("Error fetching user profile:", error);
        callback(null);
    });
  },

  updateUserProfile: async (uid: string, data: Partial<UserProfile>): Promise<void> => {
    try {
        const userDocRef = doc(db, 'users', uid);
        await updateDoc(userDocRef, data);
    } catch (error) {
        console.error("Error updating user profile:", error);
        throw error;
    }
  },

  // --- Real-time Subscriptions ---
  subscribeToTransactions: (uid: string, callback: (transactions: Transaction[]) => void): Unsubscribe => {
    const transactionsColRef = collection(db, 'users', uid, 'transactions');
    const q = query(transactionsColRef, orderBy('date', 'desc'));
    return onSnapshot(q, (querySnapshot) => {
      const transactions = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            description: data.description,
            amount: data.amount,
            category: data.category,
            date: data.date,
            tags: data.tags,
            receiptImageUrl: data.receiptImageUrl,
        } as Transaction;
      });
      callback(transactions);
    }, (error) => {
        console.error("Error fetching transactions:", error);
        callback([]);
    });
  },

  subscribeToCategories: (uid: string, callback: (categories: Category[]) => void): Unsubscribe => {
    const categoriesColRef = collection(db, 'users', uid, 'categories');
    return onSnapshot(categoriesColRef, (querySnapshot) => {
        const categories = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.name,
                color: data.color
            } as Category;
        });
        callback(categories);
    }, (error) => {
        console.error("Error fetching categories:", error);
        callback([]);
    });
  },

  subscribeToGoals: (uid: string, callback: (goals: Goal[]) => void): Unsubscribe => {
    const goalsColRef = collection(db, 'users', uid, 'goals');
    return onSnapshot(goalsColRef, (querySnapshot) => {
        const goals = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.name,
                targetAmount: data.targetAmount,
                currentAmount: data.currentAmount
            } as Goal;
        });
        callback(goals);
    }, (error) => {
        console.error("Error fetching goals:", error);
        callback([]);
    });
  },

  subscribeToBudgets: (uid: string, callback: (budgets: Budget[]) => void): Unsubscribe => {
    const budgetsColRef = collection(db, 'users', uid, 'budgets');
    return onSnapshot(budgetsColRef, (querySnapshot) => {
        const budgets = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                category: data.category,
                limit: data.limit,
                spent: data.spent || 0 // Default spent to 0 if not present
            } as Budget;
        });
        callback(budgets);
    }, (error) => {
        console.error("Error fetching budgets:", error);
        callback([]);
    });
  },

  // --- Write Operations ---
  addTransaction: async (uid: string, transactionData: Omit<Transaction, 'id'>): Promise<string> => {
    if (!uid || !transactionData || typeof transactionData.amount !== 'number' || isNaN(transactionData.amount)) {
      throw new Error("Invalid arguments for addTransaction: UID and valid transaction object required.");
    }
    try {
      // Create a clean object for Firestore, explicitly excluding undefined values to prevent crashes.
      const transactionToSend: { [key: string]: any } = {
        description: transactionData.description,
        amount: transactionData.amount,
        category: transactionData.category,
        date: transactionData.date,
      };
      
      // Only include optional fields if they have a value.
      if (transactionData.receiptImageUrl) {
        transactionToSend.receiptImageUrl = transactionData.receiptImageUrl;
      }
      if (transactionData.tags) {
        transactionToSend.tags = transactionData.tags;
      }

      const transactionsColRef = collection(db, 'users', uid, 'transactions');
      const newDocRef = await addDoc(transactionsColRef, transactionToSend);
      return newDocRef.id;
    } catch (error) {
      console.error("Error adding transaction:", error);
      throw error;
    }
  },

  addGoal: async (uid: string, goal: Omit<Goal, 'id'>): Promise<string> => {
    if (!uid || !goal || typeof goal.targetAmount !== 'number' || isNaN(goal.targetAmount) || typeof goal.currentAmount !== 'number' || isNaN(goal.currentAmount)) {
      throw new Error("Invalid arguments for addGoal: UID and valid goal object with numeric amounts required.");
    }
    try {
      const goalsColRef = collection(db, 'users', uid, 'goals');
      const newDocRef = await addDoc(goalsColRef, goal);
      return newDocRef.id;
    } catch(error){
      console.error("Error adding goal:", error);
      throw error;
    }
  },

  addBudget: async (uid: string, budget: Omit<Budget, 'id'>): Promise<string> => {
    if (!uid || !budget || typeof budget.limit !== 'number' || isNaN(budget.limit)) {
      throw new Error("Invalid arguments for addBudget: UID and valid budget object with numeric limit required.");
    }
    try {
      const budgetsColRef = collection(db, 'users', uid, 'budgets');
      // Use category name as ID to prevent duplicates
      const budgetDocRef = doc(budgetsColRef, budget.category);
      await setDoc(budgetDocRef, budget);
      return budget.category;
    } catch(error) {
      console.error("Error adding budget:", error);
      throw error;
    }
  },
};