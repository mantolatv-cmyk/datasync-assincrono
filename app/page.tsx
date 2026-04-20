'use client';

import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const { login } = useData();
  const router = useRouter();
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTokenField, setShowTokenField] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setError('Insira o token de acesso fornecido.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const success = await login(token);
      if (success) {
        router.push('/onboarding');
      } else {
        setError('Token inválido ou expirado.');
      }
    } catch {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoAccess = async () => {
    setIsLoading(true);
    const success = await login('demo-token-2025');
    if (success) {
      router.push('/onboarding');
    }
    setIsLoading(false);
  };

  return (
    <div className="login-page" id="login-page">
      {/* Background Effects */}
      <div className="login-bg" />
      <div className="login-grid" />

      {/* Floating particles */}
      <div style={{
        position: 'absolute',
        top: '15%',
        left: '10%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(0,255,136,0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        animation: 'pulse-dot 6s ease-in-out infinite',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '15%',
        width: '200px',
        height: '200px',
        background: 'radial-gradient(circle, rgba(0,255,136,0.05) 0%, transparent 70%)',
        borderRadius: '50%',
        animation: 'pulse-dot 8s ease-in-out infinite 2s',
        pointerEvents: 'none',
      }} />

      {/* Login Card */}
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div className="login-logo-text">
            DATA<span>SYNC</span>
          </div>
        </div>

        {/* Subtitle */}
        <div style={{
          display: 'inline-flex',
          padding: '4px 12px',
          background: 'var(--accent-primary-dim)',
          borderRadius: 'var(--radius-full)',
          fontSize: '0.7rem',
          fontWeight: 700,
          color: 'var(--accent-primary)',
          letterSpacing: '1px',
          textTransform: 'uppercase',
          marginBottom: '16px',
        }}>
          Portal Assíncrono — TPRM
        </div>

        <h1 style={{
          fontSize: '1.6rem',
          fontWeight: 800,
          lineHeight: 1.3,
          marginBottom: '8px',
          letterSpacing: '-0.5px',
        }}>
          Homologação de<br />
          <span style={{ color: 'var(--accent-primary)' }}>Fornecedores</span>
        </h1>

        <p className="login-subtitle">
          Ambiente seguro para envio de documentos de conformidade e avaliação de risco regulatório na cadeia de suprimentos.
        </p>

        {/* Token Access */}
        {!showTokenField ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button
              className="btn btn-primary btn-block btn-lg"
              onClick={() => setShowTokenField(true)}
              id="access-with-token-btn"
              style={{ fontSize: '0.95rem' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Acessar com Token
            </button>

            <div className="login-divider">ou</div>

            <button
              className="btn btn-ghost btn-block"
              onClick={handleDemoAccess}
              disabled={isLoading}
              id="demo-access-btn"
            >
              {isLoading ? (
                <>
                  <div className="loading-spinner" />
                  Conectando...
                </>
              ) : (
                <>
                  <span style={{ fontSize: '1.1rem' }}>⚡</span>
                  Modo Demonstração
                </>
              )}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="token-input">Token de Acesso</label>
              <input
                id="token-input"
                type="text"
                placeholder="Ex: tkn_abc123xyz..."
                value={token}
                onChange={(e) => { setToken(e.target.value); setError(''); }}
                autoFocus
                style={{ fontFamily: 'var(--font-mono)', letterSpacing: '1px' }}
              />
              <div className="form-hint">
                O token foi enviado para o e-mail do responsável.
              </div>
            </div>

            {error && (
              <div className="form-error" style={{ marginBottom: '16px' }}>
                ⚠ {error}
              </div>
            )}

            <button
              className="btn btn-primary btn-block btn-lg"
              type="submit"
              disabled={isLoading}
              id="login-submit-btn"
            >
              {isLoading ? (
                <>
                  <div className="loading-spinner" />
                  Verificando...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                    <polyline points="10 17 15 12 10 7"/>
                    <line x1="15" y1="12" x2="3" y2="12"/>
                  </svg>
                  Entrar
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={() => { setShowTokenField(false); setError(''); }}
              style={{ marginTop: '12px' }}
            >
              ← Voltar
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="login-footer">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '8px' }}>
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'var(--accent-primary)',
              boxShadow: '0 0 6px var(--accent-primary)',
            }} />
            <span style={{ color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.75rem' }}>
              Protocolo de Criptografia Ativo
            </span>
          </div>
          <span>DataSync Engine v3.0 • Powered by Antigravity</span>
        </div>
      </div>

      {/* Bottom Branding */}
      <div style={{
        position: 'fixed',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontSize: '0.75rem',
        color: 'var(--text-tertiary)',
        zIndex: 1,
      }}>
        <span>© 2025 DataSync</span>
        <span style={{ opacity: 0.3 }}>•</span>
        <span>Conformidade LGPD</span>
        <span style={{ opacity: 0.3 }}>•</span>
        <span>TPRM B2B</span>
      </div>
    </div>
  );
}
