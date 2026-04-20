'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useData } from '@/contexts/DataContext';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import ComplianceCopilot from '@/components/ComplianceCopilot';
import type { RemediationTask, RemediationPlan } from '@/lib/firestore-schema';

const priorityConfig: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  critical: { label: 'CRÍTICO', color: '#ff4d4d', bg: 'rgba(255, 77, 77, 0.1)', icon: '🔴' },
  high: { label: 'ALTO', color: '#ff8c00', bg: 'rgba(255, 140, 0, 0.1)', icon: '🟠' },
  medium: { label: 'MÉDIO', color: '#ffaa00', bg: 'rgba(255, 170, 0, 0.1)', icon: '🟡' },
  low: { label: 'BAIXO', color: '#4d9fff', bg: 'rgba(77, 159, 255, 0.1)', icon: '🔵' },
};

const statusConfig: Record<string, { label: string; color: string; icon: string }> = {
  pending: { label: 'Pendente', color: 'var(--text-tertiary)', icon: '⬜' },
  in_progress: { label: 'Em Progresso', color: 'var(--status-yellow)', icon: '🔄' },
  completed: { label: 'Concluído', color: 'var(--status-green)', icon: '✅' },
  overdue: { label: 'Atrasado', color: 'var(--status-red)', icon: '⏰' },
};

const categoryIcons: Record<string, string> = {
  lgpd: '📜',
  sla: '⏱️',
  security: '🔐',
  dpo: '👤',
};

function TaskCard({
  task,
  onStatusChange,
}: {
  task: RemediationTask;
  onStatusChange: (taskId: string, status: RemediationTask['status']) => void;
}) {
  const priority = priorityConfig[task.priority];
  const status = statusConfig[task.status];
  const dueDate = new Date(task.dueDate);
  const isOverdue = task.status !== 'completed' && dueDate < new Date();
  const daysRemaining = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const [expanded, setExpanded] = React.useState(false);

  return (
    <div
      className="card"
      style={{
        borderColor: isOverdue ? 'rgba(255, 77, 77, 0.3)' : task.status === 'completed' ? 'rgba(0, 255, 136, 0.2)' : `${priority.color}22`,
        opacity: task.status === 'completed' ? 0.7 : 1,
      }}
      id={`task-${task.id}`}
    >
      {/* Header */}
      <div
        style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}
        onClick={() => setExpanded(!expanded)}
      >
        {/* Status Checkbox */}
        <button
          className="remediation-checkbox"
          style={{
            width: '32px',
            height: '32px',
            borderRadius: 'var(--radius-md)',
            border: `2px solid ${task.status === 'completed' ? 'var(--status-green)' : 'var(--border-primary)'}`,
            background: task.status === 'completed' ? 'var(--status-green-bg)' : 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'all 0.2s ease',
            fontSize: '0.9rem',
            marginTop: '2px',
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (task.status === 'completed') {
              onStatusChange(task.id, 'pending');
            } else if (task.status === 'pending') {
              onStatusChange(task.id, 'in_progress');
            } else {
              onStatusChange(task.id, 'completed');
            }
          }}
        >
          {status.icon}
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
            <span style={{
              fontWeight: 700,
              fontSize: '0.95rem',
              textDecoration: task.status === 'completed' ? 'line-through' : 'none',
              color: task.status === 'completed' ? 'var(--text-tertiary)' : 'var(--text-primary)',
            }}>
              {categoryIcons[task.category]} {task.title}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge" style={{
              background: priority.bg,
              color: priority.color,
              border: `1px solid ${priority.color}33`,
              fontSize: '0.6rem',
              padding: '2px 8px',
            }}>
              {priority.icon} {priority.label}
            </span>

            <span className="badge" style={{
              background: isOverdue ? 'var(--status-red-bg)' : 'var(--bg-secondary)',
              color: isOverdue ? 'var(--status-red)' : 'var(--text-tertiary)',
              border: `1px solid ${isOverdue ? 'rgba(255,77,77,0.2)' : 'var(--border-primary)'}`,
              fontSize: '0.6rem',
              padding: '2px 8px',
            }}>
              {isOverdue
                ? `⏰ ${Math.abs(daysRemaining)} dias atrasado`
                : task.status === 'completed'
                  ? '✅ Concluído'
                  : `📅 ${daysRemaining} dias restantes`}
            </span>

            <span className="badge" style={{
              background: 'var(--accent-primary-dim)',
              color: 'var(--accent-primary)',
              border: '1px solid rgba(0,255,136,0.15)',
              fontSize: '0.6rem',
              padding: '2px 8px',
            }}>
              +{task.scoreImpact} pts
            </span>
          </div>
        </div>

        <span style={{
          color: 'var(--text-tertiary)',
          transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s ease',
          fontSize: '0.8rem',
        }}>
          ▼
        </span>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="animate-fade-in" style={{ marginTop: '16px', marginLeft: '44px' }}>
          {/* Description */}
          <div style={{
            padding: '12px 16px',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            marginBottom: '12px',
            borderLeft: `3px solid ${priority.color}`,
          }}>
            {task.description}
          </div>

          {/* Impact */}
          <div style={{
            padding: '10px 14px',
            background: 'var(--status-red-bg)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid rgba(255,77,77,0.1)',
            marginBottom: '12px',
          }}>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--status-red)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
              ⚠️ Impacto se não resolvido
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {task.impact}
            </div>
          </div>

          {/* How to */}
          <div style={{
            padding: '10px 14px',
            background: 'var(--accent-primary-dim)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid rgba(0,255,136,0.1)',
            marginBottom: '12px',
          }}>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
              📋 Como Resolver
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
              {task.howTo}
            </div>
          </div>

          {/* Evidence */}
          {task.requiredEvidence && (
            <div style={{
              padding: '10px 14px',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-primary)',
            }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                📎 Evidência Necessária
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {task.requiredEvidence}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          {task.status !== 'completed' && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              {task.status === 'pending' && (
                <button
                  className="btn btn-sm btn-primary"
                  onClick={(e) => { e.stopPropagation(); onStatusChange(task.id, 'in_progress'); }}
                >
                  🚀 Iniciar
                </button>
              )}
              {task.status === 'in_progress' && (
                <button
                  className="btn btn-sm btn-primary"
                  onClick={(e) => { e.stopPropagation(); onStatusChange(task.id, 'completed'); }}
                >
                  ✅ Marcar como Concluído
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function RemediationPage() {
  const router = useRouter();
  const { auth, remediationPlan, updateTaskStatus, analysisResult } = useData();

  useEffect(() => {
    if (!auth.isAuthenticated) {
      router.push('/');
    }
  }, [auth.isAuthenticated, router]);

  if (!auth.isAuthenticated) return null;

  const completedCount = remediationPlan?.tasks.filter(t => t.status === 'completed').length || 0;
  const totalCount = remediationPlan?.tasks.length || 0;
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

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
              PLANO DE REMEDIAÇÃO
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Plano de Ação — Melhoria Contínua
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
              Tarefas priorizadas automaticamente pelo Motor NLP v3.0 para elevar seu Score de Risco.
            </p>
          </div>

          {!remediationPlan || !analysisResult ? (
            <div className="card" style={{ textAlign: 'center', padding: '64px 24px', maxWidth: '600px', margin: '0 auto' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📋</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>
                Plano de Remediação Indisponível
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 24px' }}>
                Complete a análise de conformidade primeiro. O plano será gerado automaticamente com base nos gaps identificados.
              </p>
              <button className="btn btn-primary" onClick={() => router.push('/onboarding')}>
                📋 Ir para Homologação
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
              {/* Left: Tasks */}
              <div>
                {/* Progress Card */}
                <div className="card card-glass" style={{ marginBottom: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span style={{ fontWeight: 700 }}>Progresso do Plano</span>
                    <span style={{ fontWeight: 800, color: 'var(--accent-primary)' }}>
                      {completedCount}/{totalCount}
                    </span>
                  </div>
                  <div style={{
                    height: '8px',
                    background: 'var(--border-primary)',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    marginBottom: '12px',
                  }}>
                    <div style={{
                      width: `${progressPct}%`,
                      height: '100%',
                      background: progressPct === 100 ? 'var(--status-green)' : 'var(--accent-primary)',
                      borderRadius: '4px',
                      transition: 'width 0.5s ease',
                      boxShadow: `0 0 12px ${progressPct === 100 ? 'var(--status-green)' : 'var(--accent-primary)'}`,
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                    <span>
                      {progressPct === 100
                        ? '🎉 Todas as tarefas concluídas!'
                        : `${totalCount - completedCount} tarefas restantes`}
                    </span>
                    <span>Ganho projetado: +{remediationPlan.totalScoreGain} pts</span>
                  </div>
                </div>

                {/* Tasks */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {remediationPlan.tasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onStatusChange={updateTaskStatus}
                    />
                  ))}
                </div>
              </div>

              {/* Right: Summary */}
              <div>
                {/* Score Projection */}
                <div className="card card-accent" style={{ marginBottom: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '16px' }}>
                    Projeção de Score
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', marginBottom: '16px' }}>
                    {/* Current */}
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>ATUAL</div>
                      <div style={{
                        fontSize: '2rem',
                        fontWeight: 800,
                        color: analysisResult.riskLevel === 'green' ? 'var(--status-green)' :
                          analysisResult.riskLevel === 'yellow' ? 'var(--status-yellow)' : 'var(--status-red)',
                      }}>
                        {analysisResult.overallScore}
                      </div>
                    </div>

                    {/* Arrow */}
                    <div style={{ fontSize: '1.5rem', color: 'var(--accent-primary)' }}>→</div>

                    {/* Projected */}
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>PROJETADO</div>
                      <div style={{
                        fontSize: '2rem',
                        fontWeight: 800,
                        color: remediationPlan.projectedLevel === 'green' ? 'var(--status-green)' :
                          remediationPlan.projectedLevel === 'yellow' ? 'var(--status-yellow)' : 'var(--status-red)',
                      }}>
                        {remediationPlan.projectedScore}
                      </div>
                    </div>
                  </div>

                  <div style={{
                    padding: '8px 16px',
                    background: 'var(--accent-primary-dim)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.8rem',
                    color: 'var(--accent-primary)',
                    fontWeight: 600,
                  }}>
                    📈 Ganho potencial: +{remediationPlan.totalScoreGain} pontos
                  </div>
                </div>

                {/* Reassessment */}
                <div className="card" style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '12px' }}>
                    Próxima Reavaliação
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.3rem' }}>📅</span>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {new Date(remediationPlan.nextReassessmentDate).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                        {analysisResult.riskLevel === 'red' ? 'Ciclo de 3 meses (risco alto)' :
                          analysisResult.riskLevel === 'yellow' ? 'Ciclo de 6 meses (risco médio)' :
                            'Ciclo de 12 meses (risco baixo)'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Priority Breakdown */}
                <div className="card">
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '12px' }}>
                    Resumo por Prioridade
                  </div>
                  {(['critical', 'high', 'medium', 'low'] as const).map(p => {
                    const count = remediationPlan.tasks.filter(t => t.priority === p).length;
                    const completed = remediationPlan.tasks.filter(t => t.priority === p && t.status === 'completed').length;
                    if (count === 0) return null;
                    const config = priorityConfig[p];
                    return (
                      <div key={p} style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 0',
                        borderBottom: '1px solid var(--border-primary)',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>{config.icon}</span>
                          <span style={{ fontSize: '0.85rem', color: config.color }}>{config.label}</span>
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                          {completed}/{count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <ComplianceCopilot />
    </div>
  );
}
