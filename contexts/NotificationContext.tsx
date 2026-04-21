'use client';

import React, { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react';

// ---- Notification Types ----
export type NotificationType = 'success' | 'info' | 'warning' | 'error' | 'analysis' | 'sync';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  icon?: string;
  action?: {
    label: string;
    href: string;
  };
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  // Toast
  toasts: AppNotification[];
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toasts, setToasts] = useState<AppNotification[]>([]);
  const toastTimers = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const unreadCount = notifications.filter(n => !n.read).length;

  const addNotification = useCallback((
    notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>
  ) => {
    const newNotif: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      read: false,
    };

    // Add to notification list
    setNotifications(prev => [newNotif, ...prev]);

    // Show as toast
    setToasts(prev => [...prev, newNotif]);

    // Auto-dismiss toast after 5 seconds
    const timer = setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newNotif.id));
      toastTimers.current.delete(newNotif.id);
    }, 5000);

    toastTimers.current.set(newNotif.id, timer);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearAll,
        toasts,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
