'use client';

import React from 'react';
import { useData } from '@/contexts/DataContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

const NAV_ITEMS = [
  { href: '/onboarding', label: 'Homologação', icon: '📋' },
  { href: '/status', label: 'Status', icon: '📊' },
  { href: '/remediation', label: 'Remediação', icon: '🔧' },
];

export default function Sidebar() {
  const { auth, logout, vendorProfile, assessmentStatus } = useData();
  const pathname = usePathname();

  const getStatusBadge = () => {
    switch (assessmentStatus) {
      case 'completed':
        return <span className="badge badge-green badge-dot">Concluído</span>;
      case 'analyzing':
        return <span className="badge badge-yellow badge-dot">Analisando</span>;
      case 'documents_uploaded':
        return <span className="badge badge-blue badge-dot">Docs Enviados</span>;
      default:
        return <span className="badge badge-yellow badge-dot">Pendente</span>;
    }
  };

  const initials = vendorProfile?.razaoSocial
    ? vendorProfile.razaoSocial.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : auth.vendorEmail
      ? auth.vendorEmail[0].toUpperCase()
      : 'F';

  return (
    <aside className="sidebar" id="main-sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <div className="sidebar-logo-text">
          DATA<span>SYNC</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">Portal Assíncrono</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${pathname === item.href ? 'active' : ''}`}
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Assessment Status */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">Avaliação</div>
        <div style={{ padding: '8px 16px' }}>
          {getStatusBadge()}
        </div>
      </div>

      {/* Sistema Info */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">Sistema</div>
        <nav className="sidebar-nav">
          <div className="sidebar-link" style={{ cursor: 'default', opacity: 0.7 }}>
            <span className="sidebar-link-icon">🔒</span>
            <span style={{ fontSize: '0.8rem' }}>Protocolo Criptografado</span>
          </div>
          <div className="sidebar-link" style={{ cursor: 'default', opacity: 0.7 }}>
            <span className="sidebar-link-icon">🤖</span>
            <span style={{ fontSize: '0.8rem' }}>Motor NLP v3.0</span>
          </div>
        </nav>
      </div>

      {/* User Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">
              {vendorProfile?.razaoSocial || auth.vendorEmail || 'Fornecedor'}
            </div>
            <div className="sidebar-user-role">
              {vendorProfile?.setor || 'Parceiro / Fornecedor'}
            </div>
          </div>
          <button
            className="sidebar-logout"
            onClick={logout}
            title="Sair"
            id="logout-button"
          >
            ↗
          </button>
        </div>
      </div>
    </aside>
  );
}
