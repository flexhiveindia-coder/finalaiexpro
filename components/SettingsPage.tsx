import React, { useState, useEffect } from 'react';
import type { UserProfile } from '../types';
import { ThemeToggle } from './ThemeToggle';

interface SettingsPageProps {
  user: UserProfile | null;
  onProfileUpdate: (data: Partial<UserProfile>) => Promise<void>;
}

const SettingsCard: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => (
    <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4">{title}</h2>
        {children}
    </div>
);

export const SettingsPage: React.FC<SettingsPageProps> = ({ user, onProfileUpdate }) => {
    const [name, setName] = useState(user?.name || '');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setName(user?.name || '');
    }, [user]);

    const handleSaveProfile = async () => {
        if (!user || name === user.name) return;
        setIsSaving(true);
        try {
            await onProfileUpdate({ name });
        } catch (error) {
            console.error("Failed to update profile", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Settings</h1>

                <SettingsCard title="Profile">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="name" className="text-sm font-medium text-slate-500 dark:text-slate-400">Full Name</label>
                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="mt-1 w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-light dark:focus:ring-brand-dark outline-none transition"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-slate-500 dark:text-slate-400">Email Address</label>
                            <p className="text-slate-800 dark:text-slate-200 mt-1">{user?.email || 'N/A'}</p>
                        </div>
                         <div className="flex justify-end">
                            <button 
                                onClick={handleSaveProfile} 
                                disabled={isSaving || name === user?.name}
                                className="px-5 py-2 bg-brand-light text-white font-semibold rounded-lg shadow-md hover:bg-brand-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSaving ? 'Saving...' : 'Save Profile'}
                            </button>
                        </div>
                    </div>
                </SettingsCard>

                <SettingsCard title="Appearance">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Theme</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Switch between light and dark mode.</p>
                        </div>
                        <ThemeToggle />
                    </div>
                </SettingsCard>

                <SettingsCard title="Data Management">
                    <div className="space-y-4">
                        <button className="w-full text-left p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50" disabled>Export Data</button>
                        <button className="w-full text-left p-3 bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-900/50 dark:hover:bg-red-900 dark:text-red-400 rounded-lg transition-colors disabled:opacity-50" disabled>Delete Account</button>
                    </div>
                </SettingsCard>
            </div>
        </div>
    );
};
