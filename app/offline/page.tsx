'use client';

import React from 'react';

export default function OfflinePage() {
  return (
    <div className="login-page">
      <div className="login-bg" />
      <div className="login-grid" />

      <div className="login-card" style={{ textAlign: 'center' }}>
        <div className="login-logo" style={{ justifyContent: 'center' }}>
          <div className="login-logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div className="login-logo-text">
            DATA<span>SYNC</span>
          </div>
        </div>

        <div style={{ fontSize: '3.5rem', marginBottom: '16px' }}>📡</div>

        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '12px' }}>
          Sem Conexão
        </h1>

        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
          lineHeight: 1.6,
          maxWidth: '360px',
          margin: '0 auto 24px',
        }}>
          Você está offline. Verifique sua conexão com a internet e tente novamente.
          Os dados preenchidos anteriormente foram salvos localmente.
        </p>

        <div style={{
          padding: '12px 16px',
          background: 'var(--accent-primary-dim)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid rgba(0, 255, 136, 0.15)',
          fontSize: '0.8rem',
          color: 'var(--accent-primary)',
          marginBottom: '24px',
        }}>
          💡 Quando a conexão for restabelecida, seus dados serão sincronizados automaticamente.
        </div>

        <button
          className="btn btn-primary btn-block"
          onClick={() => window.location.reload()}
          id="retry-connection-btn"
        >
          🔄 Tentar Novamente
        </button>

        <div style={{
          marginTop: '24px',
          fontSize: '0.8rem',
          color: 'var(--text-tertiary)',
        }}>
          DataSync Engine v3.0 • Modo Offline
        </div>
      </div>
    </div>
  );
}
