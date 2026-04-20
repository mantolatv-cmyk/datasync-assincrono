'use client';

import React, { useState } from 'react';
import type { AnalysisResult, CategoryAnalysis } from '@/lib/firestore-schema';

interface AnalysisDossierProps {
  analysis: AnalysisResult;
}

interface CategoryCardProps {
  title: string;
  icon: string;
  category: CategoryAnalysis;
  colorVar: string;
}

function CategoryCard({ title, icon, category, colorVar }: CategoryCardProps) {
  const [expanded, setExpanded] = useState(false);
  const percentage = Math.round((category.score / category.maxScore) * 100);

  return (
    <div className="analysis-category" id={`category-${title.toLowerCase().replace(/\s/g, '-')}`}>
      <div className="analysis-header" onClick={() => setExpanded(!expanded)}>
        <div className="analysis-header-left">
          <div
            className="analysis-icon"
            style={{
              background: category.present ? `${colorVar}22` : 'var(--status-red-bg)',
              color: category.present ? colorVar : 'var(--status-red)',
            }}
          >
            {icon}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{title}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>
              {category.score}/{category.maxScore} pontos • {percentage}%
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Score Bar */}
          <div style={{
            width: '100px',
            height: '6px',
            background: 'var(--border-primary)',
            borderRadius: '3px',
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${percentage}%`,
              height: '100%',
              background: category.present
                ? percentage >= 70 ? 'var(--status-green)' : percentage >= 40 ? 'var(--status-yellow)' : 'var(--status-red)'
                : 'var(--status-red)',
              borderRadius: '3px',
              transition: 'width 0.8s ease',
            }} />
          </div>

          {/* Status */}
          <span
            className="badge"
            style={{
              background: category.present ? 'var(--status-green-bg)' : 'var(--status-red-bg)',
              color: category.present ? 'var(--status-green)' : 'var(--status-red)',
              border: `1px solid ${category.present ? 'rgba(0,255,136,0.2)' : 'rgba(255,77,77,0.2)'}`,
              fontSize: '0.65rem',
              minWidth: '70px',
              justifyContent: 'center',
            }}
          >
            {category.present ? 'DETECTADO' : 'AUSENTE'}
          </span>

          {/* Expand Arrow */}
          <span style={{
            color: 'var(--text-tertiary)',
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
            fontSize: '0.8rem',
          }}>
            ▼
          </span>
        </div>
      </div>

      {expanded && (
        <div className="analysis-body animate-fade-in">
          {category.findings.map((finding, i) => (
            <div className="finding-item" key={i}>
              <span className="finding-icon">
                {finding.type === 'found' ? '✅' : finding.type === 'partial' ? '⚠️' : '❌'}
              </span>
              <div>
                <div className="finding-text">{finding.description}</div>
                {finding.quote && (
                  <div className="finding-quote">{finding.quote}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AnalysisDossier({ analysis }: AnalysisDossierProps) {
  const categories = [
    { key: 'lgpdCompliance', title: 'Adequação à LGPD', icon: '📜', color: '#00ff88' },
    { key: 'slaPolicies', title: 'SLA de Incidentes', icon: '⏱️', color: '#4d9fff' },
    { key: 'securityProtocols', title: 'Protocolos de Segurança', icon: '🔐', color: '#ffaa00' },
    { key: 'dpoNomination', title: 'DPO Nomeado', icon: '👤', color: '#bb77ff' },
  ] as const;

  return (
    <div id="analysis-dossier">
      {/* Section Title */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px',
      }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Dossiê Analítico</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>
            Varredura sistêmica de conformidade — Motor NLP v3.0
          </p>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
          {new Date(analysis.analyzedAt).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>

      {/* Category Cards */}
      <div className="stagger-children">
        {categories.map(({ key, title, icon, color }) => (
          <CategoryCard
            key={key}
            title={title}
            icon={icon}
            category={analysis.categories[key]}
            colorVar={color}
          />
        ))}
      </div>

      {/* Critical Gaps */}
      {analysis.criticalGaps.length > 0 && (
        <div className="card" style={{
          marginTop: '20px',
          borderColor: 'rgba(255, 77, 77, 0.2)',
          background: 'var(--status-red-bg)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <span style={{ fontSize: '1.2rem' }}>🚨</span>
            <span style={{ fontWeight: 700, color: 'var(--status-red)' }}>Gaps Críticos Identificados</span>
          </div>
          {analysis.criticalGaps.map((gap, i) => (
            <div key={i} style={{
              padding: '8px 0',
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
            }}>
              <span style={{ color: 'var(--status-red)' }}>•</span>
              {gap}
            </div>
          ))}
        </div>
      )}

      {/* Recommendations */}
      {analysis.recommendations.length > 0 && (
        <div className="card" style={{
          marginTop: '16px',
          borderColor: 'rgba(0, 255, 136, 0.15)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <span style={{ fontSize: '1.2rem' }}>💡</span>
            <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>Recomendações</span>
          </div>
          {analysis.recommendations.map((rec, i) => (
            <div key={i} style={{
              padding: '8px 0',
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
            }}>
              <span style={{ color: 'var(--accent-primary)' }}>{i + 1}.</span>
              {rec}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
