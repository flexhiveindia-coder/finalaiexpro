import React, { useState } from 'react';
import { auth } from '../services/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

interface LoginPageProps {
    onSwitch: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSwitch }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            await signInWithEmailAndPassword(auth, email, password);
            // onAuthStateChanged in App.tsx will handle the successful login
        } catch (err: any) {
            if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
                setError('Login failed: The email or password you entered is incorrect. Please try again.');
            } else if (err.code === 'auth/requests-to-this-api-identitytoolkit-method-google.cloud.identitytoolkit.v1.authenticationservice.signinwithpassword-are-blocked') {
                setError('Login failed. Please check two things: 1) The Email/Password provider is enabled in your Firebase Authentication settings. 2) The `firebaseConfig` object in `services/firebase.ts` exactly matches your project\'s config from the Firebase console.');
            } else {
                setError('Failed to login. Please try again.');
            }
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-sm p-8 space-y-6 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm rounded-2xl shadow-2xl animate-scale-in">
            <div className="text-center">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Welcome Back</h1>
                <p className="text-slate-500 dark:text-slate-400">Login to continue to Aiexpro</p>
            </div>
            <form className="space-y-4" onSubmit={handleLogin}>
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
                    {isLoading ? 'Logging in...' : 'Login'}
                </button>
            </form>
            <p className="text-sm text-center text-slate-500 dark:text-slate-400">
                Don't have an account?{' '}
                <button onClick={onSwitch} className="font-semibold text-brand-light hover:underline">Register</button>
            </p>
        </div>
    );
};