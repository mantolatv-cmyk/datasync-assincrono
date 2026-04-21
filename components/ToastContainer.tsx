'use client';

import React from 'react';
import { useNotifications, type AppNotification } from '@/contexts/NotificationContext';

const typeConfig: Record<string, { color: string; bg: string; defaultIcon: string }> = {
  success: { color: '#00ff88', bg: 'rgba(0, 255, 136, 0.1)', defaultIcon: '✅' },
  info: { color: '#4d9fff', bg: 'rgba(77, 159, 255, 0.1)', defaultIcon: 'ℹ️' },
  warning: { color: '#ffaa00', bg: 'rgba(255, 170, 0, 0.1)', defaultIcon: '⚠️' },
  error: { color: '#ff4d4d', bg: 'rgba(255, 77, 77, 0.1)', defaultIcon: '❌' },
  analysis: { color: '#00ff88', bg: 'rgba(0, 255, 136, 0.1)', defaultIcon: '🧠' },
  sync: { color: '#4d9fff', bg: 'rgba(77, 159, 255, 0.1)', defaultIcon: '🔗' },
};

function ToastItem({ toast }: { toast: AppNotification }) {
  const config = typeConfig[toast.type] || typeConfig.info;
  const icon = toast.icon || config.defaultIcon;

  return (
    <div
      className="toast-item"
      style={{ borderColor: `${config.color}33` }}
      id={`toast-${toast.id}`}
    >
      <div className="toast-icon" style={{ background: config.bg }}>
        {icon}
      </div>
      <div className="toast-body">
        <div className="toast-title">{toast.title}</div>
        <div className="toast-message">{toast.message}</div>
      </div>
      <div className="toast-accent" style={{ background: config.color }} />
    </div>
  );
}

export default function ToastContainer() {
  const { toasts } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" id="toast-container">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
