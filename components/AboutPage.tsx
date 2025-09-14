import React from 'react';

const InteractiveCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <div className={`bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg ${className}`}>
        {children}
    </div>
);

export const AboutPage: React.FC = () => {
    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto space-y-6 text-slate-700 dark:text-slate-300">
                <InteractiveCard>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">About Aiexpro</h2>
                    <p className="mb-4">
                        Aiexpro is a modern, AI-powered financial assistant designed to provide a seamless and intelligent way to manage your personal finances. It goes beyond simple expense tracking by integrating a powerful suite of AI features to give you actionable insights, automated workflows, and a personalized financial overview.
                    </p>
                    <p>
                        From scanning receipts with your camera to importing bank statements from PDF and generating over 35 unique financial reports, Aiexpro is built to be your all-in-one financial companion.
                    </p>
                </InteractiveCard>

                <InteractiveCard>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">The Aiexpro Team</h2>
                    <p className="mb-4">
                        This application was proudly developed by **Saksham Singh and team**. Our goal was to create a tool that is not only powerful and feature-rich but also beautiful and a joy to use. We believe that managing money shouldn't be a chore, and we've poured our passion for technology and design into every aspect of this app.
                    </p>
                </InteractiveCard>
                
                <InteractiveCard>
                     <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">Our AI Integration</h2>
                    <p className="mb-4">
                        The core AI functionalities, including intelligent data analysis, report generation, and automated financial suggestions, were uniquely integrated by **Saksham Singh**. While the application leverages powerful generative models for its intelligence, the specific implementation, prompt engineering, and feature integration that make Aiexpro smart are a result of our dedicated development efforts.
                    </p>
                </InteractiveCard>

                <InteractiveCard>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">Contact Us</h2>
                    <p className="mb-2">
                        For any queries, feedback, or support requests, please feel free to connect with us. We'd love to hear from you!
                    </p>
                    <ul className="list-inside list-disc space-y-2">
                        <li><strong>Email:</strong> <a href="mailto:codersaksham@gmail.com" className="text-brand-light dark:text-brand-dark hover:underline">codersaksham@gmail.com</a></li>
                        <li><strong>Phone:</strong> <a href="tel:+918962890425" className="text-brand-light dark:text-brand-dark hover:underline">+91 8962890425</a></li>
                    </ul>
                </InteractiveCard>
            </div>
        </div>
    );
};