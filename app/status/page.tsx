'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useData } from '@/contexts/DataContext';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import StatusTimeline from '@/components/StatusTimeline';
import RiskScoreGauge from '@/components/RiskScoreGauge';
import AnalysisDossier from '@/components/AnalysisDossier';
import DeepAnalysisPanel from '@/components/DeepAnalysisPanel';
import ComplianceCopilot from '@/components/ComplianceCopilot';

export default function StatusPage() {
  const router = useRouter();
  const {
    auth,
    assessmentStatus,
    analysisResult,
    isAnalyzing,
    vendorProfile,
    portalSyncStatus,
  } = useData();

  useEffect(() => {
    if (!auth.isAuthenticated) {
      router.push('/');
    }
  }, [auth.isAuthenticated, router]);

  if (!auth.isAuthenticated) return null;

  const now = new Date().toISOString();

  return (
    <div className="app-layout">
      <Sidebar />
      <Header />

      <main className="main-content">
        <div className="page-container">
          {/* Page Title */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{
              display: 'inline-flex',
              padding: '4px 12px',
              background: 'var(--accent-primary-dim)',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.65rem',
              fontWeight: 700,
              color: 'var(--accent-primary)',
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
              marginBottom: '12px',
            }}>
              STATUS DA AVALIAÇÃO
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Painel de Acompanhamento
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
              {vendorProfile?.razaoSocial || 'Fornecedor'} — Avaliação TPRM
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: analysisResult ? '1fr 1fr' : '1fr', gap: '24px' }}>
            {/* Left Column */}
            <div>
              {/* Timeline Card */}
              <div className="card" style={{ marginBottom: '24px' }}>
                <div className="card-title" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '1.2rem' }}>📍</span>
                  Progresso da Avaliação
                </div>
                <StatusTimeline
                  currentStatus={assessmentStatus}
                  timestamps={{
                    created: now,
                    documentsUploaded: assessmentStatus !== 'pending' ? now : undefined,
                    analyzing: assessmentStatus === 'analyzing' || assessmentStatus === 'completed' ? now : undefined,
                    completed: assessmentStatus === 'completed' ? now : undefined,
                  }}
                />
              </div>

              {/* Analyzing Animation */}
              {isAnalyzing && (
                <div className="card card-accent" style={{ textAlign: 'center', padding: '48px 24px' }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    margin: '0 auto 20px',
                    border: '3px solid var(--border-primary)',
                    borderTop: '3px solid var(--accent-primary)',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>
                    Varredura Sistêmica em Andamento
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '400px', margin: '0 auto' }}>
                    O Motor NLP v3.0 está analisando seus documentos em busca de cláusulas protetivas, 
                    adequação à LGPD, protocolos de segurança e nomeação de DPO...
                  </p>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '24px',
                    marginTop: '24px',
                    fontSize: '0.8rem',
                    color: 'var(--text-tertiary)',
                  }}>
                    <span>📜 LGPD...</span>
                    <span>⏱️ SLA...</span>
                    <span>🔐 Segurança...</span>
                    <span>👤 DPO...</span>
                  </div>
                </div>
              )}

              {/* Portal Sync Status */}
              {analysisResult && (
                <div className="card" style={{ marginBottom: '24px' }}>
                  <div className="card-title" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.2rem' }}>🔗</span>
                    Integração — Portal do Cliente
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-primary)',
                    background: 'var(--bg-secondary)',
                  }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: portalSyncStatus === 'synced' ? 'var(--status-green-bg)' :
                        portalSyncStatus === 'error' ? 'var(--status-red-bg)' : 'var(--status-yellow-bg)',
                      fontSize: '1.2rem',
                    }}>
                      {portalSyncStatus === 'synced' ? '✅' :
                        portalSyncStatus === 'error' ? '❌' :
                          portalSyncStatus === 'syncing' ? '⏳' : '⏸️'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                        {portalSyncStatus === 'synced' ? 'Dados Sincronizados' :
                          portalSyncStatus === 'error' ? 'Erro na Sincronização' :
                            portalSyncStatus === 'syncing' ? 'Sincronizando...' : 'Aguardando'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                        {portalSyncStatus === 'synced'
                          ? 'Score e Dossiê enviados para o painel de Vendor Risk do Portal do Cliente.'
                          : portalSyncStatus === 'error'
                            ? 'Não foi possível sincronizar. Tente novamente.'
                            : 'O resultado será enviado automaticamente ao Portal do Cliente.'}
                      </div>
                    </div>
                  </div>

                  {/* Firestore Path */}
                  {portalSyncStatus === 'synced' && (
                    <div style={{
                      marginTop: '12px',
                      padding: '10px 16px',
                      background: 'var(--bg-card)',
                      borderRadius: 'var(--radius-md)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      color: 'var(--text-tertiary)',
                      border: '1px solid var(--border-primary)',
                    }}>
                      <span style={{ color: 'var(--accent-primary)' }}>Firestore:</span>{' '}
                      clients/client-001/vendors/{vendorProfile?.cnpj || 'vendor-id'}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column — Score & Dossier */}
            {analysisResult && (
              <div>
                {/* Score Card */}
                <div className="card card-glass" style={{ marginBottom: '24px', textAlign: 'center' }}>
                  <div className="card-title" style={{ marginBottom: '4px' }}>Score de Risco</div>
                  <div className="card-subtitle">Análise Algorítmica — Matriz Ponderada</div>
                  <RiskScoreGauge
                    score={analysisResult.overallScore}
                    riskLevel={analysisResult.riskLevel}
                  />

                  {/* Category Breakdown */}
                  <div style={{ marginTop: '16px' }}>
                    {[
                      { label: 'LGPD', score: analysisResult.categories.lgpdCompliance.score, max: analysisResult.categories.lgpdCompliance.maxScore, icon: '📜' },
                      { label: 'SLA', score: analysisResult.categories.slaPolicies.score, max: analysisResult.categories.slaPolicies.maxScore, icon: '⏱️' },
                      { label: 'Segurança', score: analysisResult.categories.securityProtocols.score, max: analysisResult.categories.securityProtocols.maxScore, icon: '🔐' },
                      { label: 'DPO', score: analysisResult.categories.dpoNomination.score, max: analysisResult.categories.dpoNomination.maxScore, icon: '👤' },
                    ].map((cat) => {
                      const pct = Math.round((cat.score / cat.max) * 100);
                      return (
                        <div key={cat.label} style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 0',
                        }}>
                          <span style={{ fontSize: '0.9rem', width: '20px' }}>{cat.icon}</span>
                          <span style={{ fontSize: '0.8rem', width: '80px', color: 'var(--text-secondary)' }}>{cat.label}</span>
                          <div style={{
                            flex: 1,
                            height: '6px',
                            background: 'var(--border-primary)',
                            borderRadius: '3px',
                            overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${pct}%`,
                              height: '100%',
                              background: pct >= 70 ? 'var(--status-green)' : pct >= 40 ? 'var(--status-yellow)' : 'var(--status-red)',
                              borderRadius: '3px',
                              transition: 'width 1s ease',
                            }} />
                          </div>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            width: '50px',
                            textAlign: 'right',
                            color: pct >= 70 ? 'var(--status-green)' : pct >= 40 ? 'var(--status-yellow)' : 'var(--status-red)',
                          }}>
                            {cat.score}/{cat.max}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Analysis Dossier */}
                <AnalysisDossier analysis={analysisResult} />
              </div>
            )}
          </div>

          {/* Deep Analysis — Full Width */}
          {analysisResult?.deepInsights && analysisResult.deepInsights.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <DeepAnalysisPanel insights={analysisResult.deepInsights} />
            </div>
          )}

          {/* No Analysis Yet */}
          {!analysisResult && !isAnalyzing && assessmentStatus === 'pending' && (
            <div className="card" style={{ textAlign: 'center', padding: '64px 24px', maxWidth: '600px', margin: '0 auto' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📋</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>
                Avaliação Pendente
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 24px' }}>
                Complete o formulário de homologação e envie os documentos obrigatórios para iniciar a análise de conformidade.
              </p>
              <button
                className="btn btn-primary"
                onClick={() => router.push('/onboarding')}
                id="go-to-onboarding-btn"
              >
                📋 Ir para Homologação
              </button>
            </div>
          )}
        </div>
      </main>
      <ComplianceCopilot />
    </div>
  );
}
