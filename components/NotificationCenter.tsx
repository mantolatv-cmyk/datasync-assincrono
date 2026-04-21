'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useNotifications, type AppNotification } from '@/contexts/NotificationContext';
import Link from 'next/link';

const typeConfig: Record<string, { color: string; bg: string; defaultIcon: string }> = {
  success: { color: '#00ff88', bg: 'rgba(0, 255, 136, 0.1)', defaultIcon: '✅' },
  info: { color: '#4d9fff', bg: 'rgba(77, 159, 255, 0.1)', defaultIcon: 'ℹ️' },
  warning: { color: '#ffaa00', bg: 'rgba(255, 170, 0, 0.1)', defaultIcon: '⚠️' },
  error: { color: '#ff4d4d', bg: 'rgba(255, 77, 77, 0.1)', defaultIcon: '❌' },
  analysis: { color: '#00ff88', bg: 'rgba(0, 255, 136, 0.1)', defaultIcon: '🧠' },
  sync: { color: '#4d9fff', bg: 'rgba(77, 159, 255, 0.1)', defaultIcon: '🔗' },
};

function timeAgo(timestamp: string): string {
  const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
  if (seconds < 60) return 'Agora';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m atrás`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h atrás`;
  return `${Math.floor(seconds / 86400)}d atrás`;
}

function NotificationItem({
  notification,
  onRead,
  onRemove,
}: {
  notification: AppNotification;
  onRead: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const config = typeConfig[notification.type] || typeConfig.info;
  const icon = notification.icon || config.defaultIcon;

  return (
    <div
      className={`notif-item ${notification.read ? 'read' : 'unread'}`}
      onClick={() => onRead(notification.id)}
      id={`notif-${notification.id}`}
    >
      <div className="notif-item-icon" style={{ background: config.bg }}>
        {icon}
      </div>
      <div className="notif-item-body">
        <div className="notif-item-header">
          <span className="notif-item-title">{notification.title}</span>
          <span className="notif-item-time">{timeAgo(notification.timestamp)}</span>
        </div>
        <div className="notif-item-message">{notification.message}</div>
        {notification.action && (
          <Link
            href={notification.action.href}
            className="notif-item-action"
            onClick={(e) => e.stopPropagation()}
          >
            {notification.action.label} →
          </Link>
        )}
      </div>
      {/* Unread dot */}
      {!notification.read && (
        <div className="notif-item-dot" style={{ background: config.color }} />
      )}
      {/* Remove button */}
      <button
        className="notif-item-remove"
        onClick={(e) => { e.stopPropagation(); onRemove(notification.id); }}
        title="Remover"
      >
        ✕
      </button>
    </div>
  );
}

export default function NotificationCenter() {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
  } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  return (
    <div className="notif-center" ref={panelRef} id="notification-center">
      {/* Bell Button */}
      <button
        className="notif-bell"
        onClick={() => setIsOpen(!isOpen)}
        id="notif-bell-btn"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {unreadCount > 0 && (
          <span className="notif-bell-badge">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="notif-panel" id="notif-panel">
          {/* Header */}
          <div className="notif-panel-header">
            <div>
              <span className="notif-panel-title">Notificações</span>
              {unreadCount > 0 && (
                <span className="notif-panel-count">{unreadCount}</span>
              )}
            </div>
            <div className="notif-panel-actions">
              {unreadCount > 0 && (
                <button
                  className="notif-panel-action-btn"
                  onClick={markAllAsRead}
                >
                  Marcar todas como lidas
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  className="notif-panel-action-btn"
                  onClick={clearAll}
                  style={{ color: 'var(--status-red)' }}
                >
                  Limpar
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="notif-panel-list">
            {notifications.length === 0 ? (
              <div className="notif-empty">
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🔔</div>
                <div style={{ fontWeight: 600, marginBottom: '4px' }}>Nenhuma notificação</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                  Você será notificado sobre uploads, análises e atualizações.
                </div>
              </div>
            ) : (
              notifications.map(notif => (
                <NotificationItem
                  key={notif.id}
                  notification={notif}
                  onRead={markAsRead}
                  onRemove={removeNotification}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
