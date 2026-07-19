import React from 'react';
import { useTheme } from '../hooks/useTheme.js';
import { Sun, Moon } from 'lucide-react';

const AuthLayout = ({ children }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 py-12 transition-colors duration-300">
      {/* Floating Theme Switcher */}
      <div className="absolute top-6 right-6">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      <div className="w-full max-w-md">
        {/* Logo/Brand Heading */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-bold text-2xl shadow-sm mb-4">
            B
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Welcome to BuildTrack
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 text-center">
            Modern Construction Operations Platform
          </p>
        </div>

        {/* Children panel (Login or Register cards) */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl shadow-xl shadow-zinc-200/20 dark:shadow-none p-8 transition-colors duration-300">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
