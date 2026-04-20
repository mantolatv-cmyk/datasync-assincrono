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
import { generateMockAnalysis } from '@/lib/nlp-analyzer';
import { generateDeepInsights } from '@/lib/deep-analysis';
import { generateRemediationPlan } from '@/lib/remediation-engine';
import { buildClientVendorRecord, updatePortalDoCliente } from '@/lib/portal-integration';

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
    // Mock login — accepts any token
    await new Promise(resolve => setTimeout(resolve, 1200));

    setAuth({
      isAuthenticated: true,
      vendorEmail: 'fornecedor@empresa.com.br',
      assessmentId: 'assessment-' + Date.now().toString(36),
      token,
    });
    return true;
  }, []);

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
  }, []);

  const uploadDocument = useCallback(async (docType: DocumentType, file: File) => {
    // Simulate upload progress
    await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

    const doc: UploadedDocument = {
      docType,
      fileName: file.name,
      storagePath: `assessments/${auth.assessmentId}/documents/${docType}/${file.name}`,
      uploadedAt: new Date().toISOString(),
      fileSize: file.size,
      analyzed: false,
    };

    setUploads(prev => ({ ...prev, [docType]: doc }));
  }, [auth.assessmentId]);

  const updateQuestionnaire = useCallback((answers: QuestionnaireAnswers) => {
    setQuestionnaireAnswers(answers);
  }, []);

  const triggerAnalysis = useCallback(async () => {
    setIsAnalyzing(true);

    // Simulate AI analysis processing (3-5 seconds)
    await new Promise(resolve => setTimeout(resolve, 3000 + Math.random() * 2000));

    // Generate mock analysis result
    const result = generateMockAnalysis();

    // Generate deep insights (IA Generativa)
    const deepInsights = generateDeepInsights(result);
    result.deepInsights = deepInsights;

    setAnalysisResult(result);
    setIsAnalyzing(false);

    // Generate remediation plan
    const assessmentId = assessment?.id || 'mock-assessment-001';
    const plan = generateRemediationPlan(assessmentId, result);
    setRemediationPlan(plan);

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
      } else {
        setPortalSyncStatus('error');
      }
    } catch {
      setPortalSyncStatus('error');
    }
  }, [assessment?.id, assessment?.vendorId, vendorProfile?.razaoSocial, vendorProfile?.setor]);

  const updateTaskStatus = useCallback((taskId: string, status: RemediationTask['status']) => {
    setRemediationPlan(prev => {
      if (!prev) return null;
      return {
        ...prev,
        tasks: prev.tasks.map(t =>
          t.id === taskId
            ? { ...t, status, completedAt: status === 'completed' ? new Date().toISOString() : undefined }
            : t
        ),
      };
    });
  }, []);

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
