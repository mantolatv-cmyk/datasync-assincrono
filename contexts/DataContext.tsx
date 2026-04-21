'use client';

import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type {
  Assessment,
  AssessmentStatus,
  VendorProfile,
  UploadedDocument,
  AnalysisResult,
  DocumentType,
  QuestionnaireAnswers,
  RemediationPlan,
  RemediationTask,
} from '@/lib/firestore-schema';
import { DOCUMENT_LABELS } from '@/lib/firestore-schema';
import { generateMockAnalysis } from '@/lib/nlp-analyzer';
import { generateDeepInsights } from '@/lib/deep-analysis';
import { generateRemediationPlan } from '@/lib/remediation-engine';
import { buildClientVendorRecord, updatePortalDoCliente } from '@/lib/portal-integration';
import { useNotifications } from '@/contexts/NotificationContext';

// ---- Types ----
interface AuthState {
  isAuthenticated: boolean;
  vendorEmail: string | null;
  assessmentId: string | null;
  token: string | null;
}

export interface UploadState {
  privacy_policy: UploadedDocument | null;
  lgpd_terms: UploadedDocument | null;
  certifications: UploadedDocument | null;
  dpa: UploadedDocument | null;
}

interface DataContextType {
  // Auth
  auth: AuthState;
  login: (token: string) => Promise<boolean>;
  logout: () => void;

  // Assessment
  assessment: Assessment | null;
  currentStep: number;
  setCurrentStep: (step: number) => void;

  // Vendor Profile
  vendorProfile: VendorProfile | null;
  updateVendorProfile: (profile: VendorProfile) => void;

  // Uploads
  uploads: UploadState;
  uploadDocument: (docType: DocumentType, file: File) => Promise<void>;
  allDocumentsUploaded: boolean;

  // Questionnaire
  questionnaireAnswers: QuestionnaireAnswers | null;
  updateQuestionnaire: (answers: QuestionnaireAnswers) => void;

  // Analysis
  analysisResult: AnalysisResult | null;
  isAnalyzing: boolean;
  triggerAnalysis: () => Promise<void>;

  // Remediation
  remediationPlan: RemediationPlan | null;
  updateTaskStatus: (taskId: string, status: RemediationTask['status']) => void;

  // Portal Integration
  portalSyncStatus: 'idle' | 'syncing' | 'synced' | 'error';

  // Overall Status
  assessmentStatus: AssessmentStatus;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { addNotification } = useNotifications();

  // Auth State
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    vendorEmail: null,
    assessmentId: null,
    token: null,
  });

  // Assessment State
  const [currentStep, setCurrentStep] = useState(0);
  const [vendorProfile, setVendorProfile] = useState<VendorProfile | null>(null);
  const [uploads, setUploads] = useState<UploadState>({
    privacy_policy: null,
    lgpd_terms: null,
    certifications: null,
    dpa: null,
  });
  const [questionnaireAnswers, setQuestionnaireAnswers] = useState<QuestionnaireAnswers | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [portalSyncStatus, setPortalSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [remediationPlan, setRemediationPlan] = useState<RemediationPlan | null>(null);

  // Derived Status
  const allDocumentsUploaded = !!(
    uploads.privacy_policy &&
    uploads.lgpd_terms &&
    uploads.certifications &&
    uploads.dpa
  );

  const assessmentStatus: AssessmentStatus = (() => {
    if (analysisResult) return 'completed';
    if (isAnalyzing) return 'analyzing';
    if (allDocumentsUploaded) return 'documents_uploaded';
    return 'pending';
  })();

  // Build full assessment object
  const assessment: Assessment | null = auth.isAuthenticated ? {
    id: auth.assessmentId || 'mock-assessment-001',
    vendorId: 'vendor-' + (vendorProfile?.cnpj || '000'),
    clientId: 'client-001',
    token: auth.token || '',
    status: assessmentStatus,
    createdAt: new Date().toISOString(),
    completedAt: analysisResult ? analysisResult.analyzedAt : null,
    vendorProfile,
    documents: Object.values(uploads).filter(Boolean) as UploadedDocument[],
    analysis: analysisResult,
  } : null;

  // ---- Actions ----

  const login = useCallback(async (token: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 1200));

    setAuth({
      isAuthenticated: true,
      vendorEmail: 'fornecedor@empresa.com.br',
      assessmentId: 'assessment-' + Date.now().toString(36),
      token,
    });

    addNotification({
      type: 'success',
      icon: '🔐',
      title: 'Sessão Iniciada',
      message: 'Autenticação realizada com sucesso. Bem-vindo ao Portal Assíncrono.',
      action: { label: 'Iniciar Homologação', href: '/onboarding' },
    });

    return true;
  }, [addNotification]);

  const logout = useCallback(() => {
    setAuth({
      isAuthenticated: false,
      vendorEmail: null,
      assessmentId: null,
      token: null,
    });
    setCurrentStep(0);
    setVendorProfile(null);
    setUploads({ privacy_policy: null, lgpd_terms: null, certifications: null, dpa: null });
    setQuestionnaireAnswers(null);
    setAnalysisResult(null);
    setPortalSyncStatus('idle');
    setRemediationPlan(null);
  }, []);

  const updateVendorProfile = useCallback((profile: VendorProfile) => {
    setVendorProfile(profile);

    addNotification({
      type: 'info',
      icon: '🏢',
      title: 'Cadastro Atualizado',
      message: `Perfil de ${profile.razaoSocial} salvo com sucesso.`,
    });
  }, [addNotification]);

  const uploadDocument = useCallback(async (docType: DocumentType, file: File) => {
    await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

    const doc: UploadedDocument = {
      docType,
      fileName: file.name,
      storagePath: `assessments/${auth.assessmentId}/documents/${docType}/${file.name}`,
      uploadedAt: new Date().toISOString(),
      fileSize: file.size,
      analyzed: false,
    };

    setUploads(prev => {
      const newUploads = { ...prev, [docType]: doc };

      // Check if all uploaded now
      const allUploaded = !!(
        newUploads.privacy_policy &&
        newUploads.lgpd_terms &&
        newUploads.certifications &&
        newUploads.dpa
      );

      if (allUploaded) {
        // Delay to fire after state update
        setTimeout(() => {
          addNotification({
            type: 'success',
            icon: '📦',
            title: 'Todos os Documentos Enviados',
            message: '4/4 documentos recebidos. Você pode prosseguir para o questionário.',
            action: { label: 'Avançar', href: '/onboarding' },
          });
        }, 300);
      }

      return newUploads;
    });

    const label = DOCUMENT_LABELS[docType]?.label || docType;
    addNotification({
      type: 'success',
      icon: '📄',
      title: 'Documento Enviado',
      message: `${label} — ${file.name} (${(file.size / 1024).toFixed(0)} KB) enviado com sucesso.`,
    });
  }, [auth.assessmentId, addNotification]);

  const updateQuestionnaire = useCallback((answers: QuestionnaireAnswers) => {
    setQuestionnaireAnswers(answers);

    addNotification({
      type: 'info',
      icon: '📝',
      title: 'Questionário Salvo',
      message: 'Respostas do questionário de conformidade registradas.',
    });
  }, [addNotification]);

  const triggerAnalysis = useCallback(async () => {
    setIsAnalyzing(true);

    addNotification({
      type: 'analysis',
      icon: '🤖',
      title: 'Análise Iniciada',
      message: 'O Motor NLP v3.0 + IA Generativa estão processando seus documentos...',
      action: { label: 'Acompanhar', href: '/status' },
    });

    await new Promise(resolve => setTimeout(resolve, 3000 + Math.random() * 2000));

    const result = generateMockAnalysis();
    const deepInsights = generateDeepInsights(result);
    result.deepInsights = deepInsights;

    setAnalysisResult(result);
    setIsAnalyzing(false);

    // Score notification
    const levelEmoji = result.riskLevel === 'green' ? '🟢' : result.riskLevel === 'yellow' ? '🟡' : '🔴';
    const levelText = result.riskLevel === 'green' ? 'Risco Baixo' : result.riskLevel === 'yellow' ? 'Risco Médio' : 'Risco Alto';
    addNotification({
      type: result.riskLevel === 'green' ? 'success' : result.riskLevel === 'yellow' ? 'warning' : 'error',
      icon: levelEmoji,
      title: `Análise Concluída — Score ${result.overallScore}/100`,
      message: `Classificação: ${levelText}. ${result.criticalGaps.length} gap(s) crítico(s) identificado(s). ${deepInsights.length} insights da IA Generativa.`,
      action: { label: 'Ver Dossiê Completo', href: '/status' },
    });

    // Critical gaps notification
    if (result.criticalGaps.length > 0) {
      setTimeout(() => {
        addNotification({
          type: 'warning',
          icon: '🚨',
          title: `${result.criticalGaps.length} Gap(s) Crítico(s) Detectado(s)`,
          message: result.criticalGaps.slice(0, 2).join(' • '),
          action: { label: 'Ver Plano de Remediação', href: '/remediation' },
        });
      }, 800);
    }

    // Remediation plan
    const assessmentId = assessment?.id || 'mock-assessment-001';
    const plan = generateRemediationPlan(assessmentId, result);
    setRemediationPlan(plan);

    setTimeout(() => {
      addNotification({
        type: 'info',
        icon: '📋',
        title: 'Plano de Remediação Gerado',
        message: `${plan.tasks.length} tarefas priorizadas. Ganho potencial de +${plan.totalScoreGain} pontos no score.`,
        action: { label: 'Ver Plano', href: '/remediation' },
      });
    }, 1500);

    // Sync with Portal do Cliente
    setPortalSyncStatus('syncing');
    try {
      const vendorRecord = buildClientVendorRecord(
        assessment?.vendorId || 'vendor-000',
        vendorProfile?.razaoSocial || 'Empresa Demo',
        vendorProfile?.setor || 'Tecnologia',
        result
      );

      const syncResult = await updatePortalDoCliente('client-001', vendorRecord);

      if (syncResult.success) {
        setPortalSyncStatus('synced');
        addNotification({
          type: 'sync',
          icon: '🔗',
          title: 'Portal do Cliente Sincronizado',
          message: 'Score e Dossiê enviados com sucesso para o painel de Vendor Risk do contratante.',
        });
      } else {
        setPortalSyncStatus('error');
        addNotification({
          type: 'error',
          icon: '❌',
          title: 'Falha na Sincronização',
          message: 'Não foi possível enviar os dados ao Portal do Cliente. Tentaremos novamente.',
        });
      }
    } catch {
      setPortalSyncStatus('error');
      addNotification({
        type: 'error',
        icon: '❌',
        title: 'Erro de Conexão',
        message: 'Falha ao conectar com o Portal do Cliente. Verifique sua conexão.',
      });
    }
  }, [assessment?.id, assessment?.vendorId, vendorProfile?.razaoSocial, vendorProfile?.setor, addNotification]);

  const updateTaskStatus = useCallback((taskId: string, status: RemediationTask['status']) => {
    setRemediationPlan(prev => {
      if (!prev) return null;

      const task = prev.tasks.find(t => t.id === taskId);
      if (task && status === 'completed') {
        addNotification({
          type: 'success',
          icon: '✅',
          title: 'Tarefa Concluída',
          message: `"${task.title}" marcada como concluída. +${task.scoreImpact} pontos potenciais.`,
          action: { label: 'Ver Progresso', href: '/remediation' },
        });
      } else if (task && status === 'in_progress') {
        addNotification({
          type: 'info',
          icon: '🔄',
          title: 'Tarefa Iniciada',
          message: `"${task.title}" agora está em progresso.`,
        });
      }

      return {
        ...prev,
        tasks: prev.tasks.map(t =>
          t.id === taskId
            ? { ...t, status, completedAt: status === 'completed' ? new Date().toISOString() : undefined }
            : t
        ),
      };
    });
  }, [addNotification]);

  const value: DataContextType = {
    auth,
    login,
    logout,
    assessment,
    currentStep,
    setCurrentStep,
    vendorProfile,
    updateVendorProfile,
    uploads,
    uploadDocument,
    allDocumentsUploaded,
    questionnaireAnswers,
    updateQuestionnaire,
    analysisResult,
    isAnalyzing,
    triggerAnalysis,
    remediationPlan,
    updateTaskStatus,
    portalSyncStatus,
    assessmentStatus,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextType {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
