import React, { useState } from 'react';
import { auth } from '../services/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { firestoreService } from '../services/firestoreService';

interface RegisterPageProps {
    onSwitch: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onSwitch }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            if (userCredential.user) {
              await firestoreService.createUserProfile(userCredential.user.uid, name, email);
            }
            // onAuthStateChanged in App.tsx will handle the successful registration
        } catch (err: any) {
            if (err.code === 'auth/email-already-in-use') {
                setError('This email is already registered.');
            } else if (err.code === 'auth/weak-password') {
                setError('Password should be at least 6 characters.');
            } else {
                setError('Failed to create an account. Please try again.');
            }
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-sm p-8 space-y-6 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm rounded-2xl shadow-2xl animate-scale-in">
            <div className="text-center">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Create Account</h1>
                <p className="text-slate-500 dark:text-slate-400">Start your financial journey with Aiexpro</p>
            </div>
            <form className="space-y-4" onSubmit={handleRegister}>
                <input 
                    className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition" 
                    type="text" 
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required 
                />
                <input 
                    className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition" 
                    type="email" 
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                />
                <input 
                    className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition" 
                    type="password" 
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                />
                 {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
                <button 
                    type="submit" 
                    className="w-full px-6 py-3 bg-brand-light text-white font-semibold rounded-lg shadow-lg hover:bg-brand-dark transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50"
                    disabled={isLoading}
                >
                    {isLoading ? 'Creating Account...' : 'Register'}
                </button>
            </form>
            <p className="text-sm text-center text-slate-500 dark:text-slate-400">
                Already have an account?{' '}
                <button onClick={onSwitch} className="font-semibold text-brand-light hover:underline">Login</button>
            </p>
        </div>
    );
};