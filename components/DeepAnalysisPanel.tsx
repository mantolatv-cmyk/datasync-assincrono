'use client';

import React, { useState } from 'react';
import type { DeepInsight } from '@/lib/firestore-schema';

interface DeepAnalysisPanelProps {
  insights: DeepInsight[];
}

const severityConfig: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  critical: { label: 'CRÍTICO', color: '#ff4d4d', bg: 'rgba(255, 77, 77, 0.1)', icon: '🚨' },
  high: { label: 'ALTO', color: '#ff8c00', bg: 'rgba(255, 140, 0, 0.1)', icon: '⚠️' },
  medium: { label: 'MÉDIO', color: '#ffaa00', bg: 'rgba(255, 170, 0, 0.1)', icon: '📋' },
  low: { label: 'BAIXO', color: '#4d9fff', bg: 'rgba(77, 159, 255, 0.1)', icon: 'ℹ️' },
  positive: { label: 'POSITIVO', color: '#00ff88', bg: 'rgba(0, 255, 136, 0.1)', icon: '✅' },
};

const categoryLabels: Record<string, string> = {
  lgpd: '📜 LGPD',
  sla: '⏱️ SLA',
  security: '🔐 Segurança',
  dpo: '👤 DPO',
  general: '📊 Geral',
};

export default function DeepAnalysisPanel({ insights }: DeepAnalysisPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all' ? insights : insights.filter(i => i.category === filter);
  const categories = [...new Set(insights.map(i => i.category))];

  return (
    <div id="deep-analysis-panel">
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <span style={{ fontSize: '1.3rem' }}>🧠</span>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Análise Profunda — IA Generativa</h2>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', lineHeight: 1.5 }}>
          Insights semânticos gerados pelo motor de IA sobre conformidade, riscos e recomendações, com base legal e nível de confiança.
        </p>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button
          className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setFilter('all')}
        >
          Todos ({insights.length})
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            className={`btn btn-sm ${filter === cat ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter(cat)}
          >
            {categoryLabels[cat]} ({insights.filter(i => i.category === cat).length})
          </button>
        ))}
      </div>

      {/* Insights List */}
      <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filtered.map((insight) => {
          const config = severityConfig[insight.severity];
          const isExpanded = expandedId === insight.id;

          return (
            <div
              key={insight.id}
              className="card"
              style={{
                borderColor: `${config.color}22`,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onClick={() => setExpandedId(isExpanded ? null : insight.id)}
              id={`insight-${insight.id}`}
            >
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1 }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-md)',
                    background: config.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1rem',
                    flexShrink: 0,
                  }}>
                    {config.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{insight.title}</span>
                      <span className="badge" style={{
                        background: config.bg,
                        color: config.color,
                        border: `1px solid ${config.color}33`,
                        fontSize: '0.6rem',
                        padding: '2px 8px',
                      }}>
                        {config.label}
                      </span>
                    </div>
                    <div style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-tertiary)',
                      display: 'flex',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}>
                      <span>{categoryLabels[insight.category]}</span>
                      {insight.documentRef && <span>📄 {insight.documentRef}</span>}
                      <span style={{ color: config.color }}>
                        Confiança: {Math.round(insight.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expand arrow */}
                <span style={{
                  color: 'var(--text-tertiary)',
                  transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                  fontSize: '0.8rem',
                  flexShrink: 0,
                  marginTop: '4px',
                }}>
                  ▼
                </span>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="animate-fade-in" style={{ marginTop: '16px' }}>
                  {/* Analysis Text */}
                  <div style={{
                    padding: '16px',
                    background: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.9rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.7,
                    borderLeft: `3px solid ${config.color}`,
                    marginBottom: '12px',
                  }}>
                    {insight.analysis}
                  </div>

                  {/* Metadata Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {insight.clauseRef && (
                      <div style={{
                        padding: '10px 14px',
                        background: 'var(--bg-card)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-primary)',
                      }}>
                        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                          Referência
                        </div>
                        <div style={{ fontSize: '0.85rem' }}>📑 {insight.clauseRef}</div>
                      </div>
                    )}

                    {insight.legalBasis && (
                      <div style={{
                        padding: '10px 14px',
                        background: 'var(--bg-card)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-primary)',
                      }}>
                        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                          Base Legal
                        </div>
                        <div style={{ fontSize: '0.85rem' }}>⚖️ {insight.legalBasis}</div>
                      </div>
                    )}
                  </div>

                  {/* Recommendation */}
                  {insight.recommendation && (
                    <div style={{
                      marginTop: '12px',
                      padding: '12px 16px',
                      background: 'var(--accent-primary-dim)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid rgba(0, 255, 136, 0.15)',
                    }}>
                      <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
                        💡 Recomendação da IA
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        {insight.recommendation}
                      </div>
                    </div>
                  )}

                  {/* Confidence Bar */}
                  <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', minWidth: '80px' }}>Confiança IA</span>
                    <div style={{
                      flex: 1,
                      height: '4px',
                      background: 'var(--border-primary)',
                      borderRadius: '2px',
                      overflow: 'hidden',
                    }}>
                      <div style={{
                        width: `${insight.confidence * 100}%`,
                        height: '100%',
                        background: config.color,
                        borderRadius: '2px',
                        transition: 'width 0.8s ease',
                      }} />
                    </div>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: config.color,
                      minWidth: '35px',
                      textAlign: 'right',
                    }}>
                      {Math.round(insight.confidence * 100)}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
