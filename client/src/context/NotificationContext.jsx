import React, { createContext, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, X, Info, AlertTriangle } from 'lucide-react';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const showNotification = (message, type = 'success', duration = 4000) => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, duration);
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      {/* Floating Notifications Container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full">
        {notifications.map((n) => {
          let bgClass = 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800';
          let textClass = 'text-zinc-900 dark:text-zinc-100';
          let Icon = Info;
          let iconColor = 'text-zinc-500';

          if (n.type === 'success') {
            bgClass = 'bg-zinc-900 dark:bg-zinc-100 border-zinc-800 dark:border-zinc-200';
            textClass = 'text-white dark:text-zinc-950';
            Icon = CheckCircle2;
            iconColor = 'text-emerald-400 dark:text-emerald-600';
          } else if (n.type === 'error') {
            bgClass = 'bg-red-500 dark:bg-red-950 border-red-600 dark:border-red-900';
            textClass = 'text-white dark:text-red-200';
            Icon = AlertCircle;
            iconColor = 'text-white';
          } else if (n.type === 'warning') {
            bgClass = 'bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-900/30';
            textClass = 'text-amber-800 dark:text-amber-300';
            Icon = AlertTriangle;
            iconColor = 'text-amber-500';
          }

          return (
            <div
              key={n.id}
              className={`flex items-start justify-between gap-3.5 p-4 rounded-xl border shadow-lg backdrop-blur-md transition-all duration-300 animate-in slide-in-from-bottom duration-300 ${bgClass}`}
            >
              <div className="flex gap-2.5">
                <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
                <p className={`text-xs font-medium leading-relaxed ${textClass}`}>
                  {n.message}
                </p>
              </div>
              <button
                onClick={() => removeNotification(n.id)}
                className={`p-0.5 rounded-lg opacity-60 hover:opacity-100 transition-opacity ${textClass}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
