'use client';

import React from 'react';
import { useData } from '@/contexts/DataContext';

export default function Header() {
  const { assessmentStatus, analysisResult } = useData();

  const getStatusLabel = () => {
    switch (assessmentStatus) {
      case 'completed':
        return { text: 'CONCLUÍDO', color: 'var(--status-green)' };
      case 'analyzing':
        return { text: 'ANALISANDO', color: 'var(--status-yellow)' };
      case 'documents_uploaded':
        return { text: 'DOCS ENVIADOS', color: 'var(--status-blue)' };
      default:
        return { text: 'PENDENTE', color: 'var(--status-yellow)' };
    }
  };

  const status = getStatusLabel();

  return (
    <header className="header" id="main-header">
      {/* Search */}
      <div className="header-search">
        <span className="header-search-icon">🔍</span>
        <input
          type="text"
          placeholder="Pesquisar documentos, status..."
          id="header-search-input"
        />
      </div>

      {/* Right Actions */}
      <div className="header-right">
        {/* Conformity Status */}
        {analysisResult && (
          <div className="header-status" id="header-conformity-status">
            <span style={{ fontSize: '0.9rem' }}>⊘</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SCORE:</span>
            <span style={{ fontWeight: 800, color: status.color }}>
              {analysisResult.overallScore}%
            </span>
            <span 
              className="badge"
              style={{ 
                background: `${status.color}22`,
                color: status.color,
                border: `1px solid ${status.color}33`,
                fontSize: '0.65rem',
                padding: '2px 8px',
              }}
            >
              {analysisResult.riskLevel === 'green' ? 'RISCO BAIXO' : 
               analysisResult.riskLevel === 'yellow' ? 'RISCO MÉDIO' : 'RISCO ALTO'}
            </span>
          </div>
        )}

        {/* Status Badge */}
        <div 
          className="header-status"
          style={{ borderColor: `${status.color}33` }}
          id="header-assessment-status"
        >
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: status.color,
            boxShadow: `0 0 8px ${status.color}`,
          }} />
          <span style={{ color: status.color, fontWeight: 700, fontSize: '0.75rem' }}>
            {status.text}
          </span>
        </div>

        {/* Notification */}
        <div className="header-notification" id="header-notifications">
          🔔
          {assessmentStatus === 'completed' && (
            <div className="header-notification-badge" />
          )}
        </div>
      </div>
    </header>
  );
}
