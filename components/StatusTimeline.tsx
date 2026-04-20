'use client';

import React from 'react';
import type { AssessmentStatus } from '@/lib/firestore-schema';

interface StatusTimelineProps {
  currentStatus: AssessmentStatus;
  timestamps?: {
    created?: string;
    documentsUploaded?: string;
    analyzing?: string;
    completed?: string;
  };
}

const STEPS = [
  { status: 'pending' as const, label: 'Cadastro Iniciado', icon: '📝', description: 'Perfil do fornecedor cadastrado' },
  { status: 'documents_uploaded' as const, label: 'Documentos Enviados', icon: '📄', description: 'PDFs obrigatórios recebidos' },
  { status: 'analyzing' as const, label: 'Varredura IA', icon: '🤖', description: 'Análise NLP em processamento' },
  { status: 'completed' as const, label: 'Avaliação Concluída', icon: '✅', description: 'Score calculado e dossiê gerado' },
];

const STATUS_ORDER: AssessmentStatus[] = ['pending', 'documents_uploaded', 'analyzing', 'completed'];

export default function StatusTimeline({ currentStatus, timestamps }: StatusTimelineProps) {
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);

  const getTimestamp = (status: AssessmentStatus): string | undefined => {
    if (!timestamps) return undefined;
    switch (status) {
      case 'pending': return timestamps.created;
      case 'documents_uploaded': return timestamps.documentsUploaded;
      case 'analyzing': return timestamps.analyzing;
      case 'completed': return timestamps.completed;
    }
  };

  return (
    <div className="timeline" id="status-timeline">
      {STEPS.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;
        const isPending = index > currentIndex;
        const timestamp = getTimestamp(step.status);

        return (
          <div className="timeline-item" key={step.status}>
            <div
              className={`timeline-dot ${isCompleted ? 'completed' : isActive ? 'active' : 'pending'}`}
            />
            <div>
              <div
                className="timeline-title"
                style={{
                  color: isPending ? 'var(--text-tertiary)' : 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span>{step.icon}</span>
                {step.label}
                {isActive && (
                  <div className="loading-spinner" style={{ width: '14px', height: '14px' }} />
                )}
              </div>
              <div style={{
                fontSize: '0.8rem',
                color: 'var(--text-tertiary)',
                marginTop: '4px',
              }}>
                {step.description}
              </div>
              {timestamp && (
                <div className="timeline-time" style={{ marginTop: '4px' }}>
                  {new Date(timestamp).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
