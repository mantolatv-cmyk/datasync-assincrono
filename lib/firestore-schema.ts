// ============================================================
// DataSync Portal Assíncrono — Firestore Schema Types
// ============================================================

/** Status de uma avaliação de fornecedor */
export type AssessmentStatus =
  | 'pending'
  | 'documents_uploaded'
  | 'analyzing'
  | 'completed';

/** Nível de risco */
export type RiskLevel = 'green' | 'yellow' | 'red';

/** Status do vendor no Portal do Cliente */
export type VendorStatus =
  | 'pending'
  | 'in_review'
  | 'approved'
  | 'attention'
  | 'blocked';

/** Tipos de documento obrigatórios */
export type DocumentType =
  | 'privacy_policy'
  | 'lgpd_terms'
  | 'certifications'
  | 'dpa';

/** Informações do documento */
export const DOCUMENT_LABELS: Record<DocumentType, { label: string; description: string }> = {
  privacy_policy: {
    label: 'Política de Privacidade e Segurança da Informação',
    description: 'Documento que descreve as práticas de privacidade e segurança da informação da sua organização.',
  },
  lgpd_terms: {
    label: 'Termos de Adequação à LGPD',
    description: 'Documento que comprova a adequação da sua organização à Lei Geral de Proteção de Dados (Lei 13.709/2018).',
  },
  certifications: {
    label: 'Certificações e Relatórios de Auditoria',
    description: 'ISO 27001, ISO 9001, SOC2 ou outros relatórios de auditoria de segurança aplicáveis ao seu setor.',
  },
  dpa: {
    label: 'Acordo de Processamento de Dados (DPA)',
    description: 'Data Processing Agreement que regula o tratamento de dados pessoais entre controlador e operador.',
  },
};

/** Setores de atuação */
export const SECTORS = [
  'Tecnologia',
  'Manufatura',
  'Logística',
  'Prestação de Serviços',
  'Financeiro',
  'Saúde',
  'Educação',
  'Varejo',
  'Agronegócio',
  'Construção Civil',
  'Telecomunicações',
  'Energia',
  'Outro',
] as const;

export type Sector = (typeof SECTORS)[number];

// ---- Firestore Document Interfaces ----

/** Informações do perfil do fornecedor */
export interface VendorProfile {
  cnpj: string;
  razaoSocial: string;
  setor: Sector;
  responsavel: {
    nome: string;
    email: string;
    telefone: string;
  };
  questionnaireAnswers: QuestionnaireAnswers;
}

/** Respostas do questionário de conformidade */
export interface QuestionnaireAnswers {
  hasDPO: boolean;
  dpoName?: string;
  dpoContact?: string;
  hasIncidentPlan: boolean;
  incidentSLA?: string;
  usesEncryption: boolean;
  encryptionDetails?: string;
  hasAccessControl: boolean;
  hasBackupPolicy: boolean;
  hasAuditTrail: boolean;
  hasDataRetentionPolicy: boolean;
  employeeTraining: boolean;
  lastAuditDate?: string;
}

/** Metadados de documento enviado */
export interface UploadedDocument {
  docType: DocumentType;
  fileName: string;
  storagePath: string;
  uploadedAt: string;
  fileSize: number;
  analyzed: boolean;
}

/** Resultado da análise por categoria */
export interface CategoryAnalysis {
  score: number;
  maxScore: number;
  present: boolean;
  findings: Finding[];
}

/** Um achado individual da análise */
export interface Finding {
  type: 'found' | 'missing' | 'partial';
  description: string;
  quote?: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

/** Resultado completo da análise */
export interface AnalysisResult {
  overallScore: number;
  riskLevel: RiskLevel;
  analyzedAt: string;
  categories: {
    lgpdCompliance: CategoryAnalysis;
    slaPolicies: CategoryAnalysis;
    securityProtocols: CategoryAnalysis;
    dpoNomination: CategoryAnalysis;
  };
  criticalGaps: string[];
  recommendations: string[];
  dossierText: string;
  deepInsights?: DeepInsight[];
}

/** Insight gerado por IA Generativa */
export interface DeepInsight {
  id: string;
  category: 'lgpd' | 'sla' | 'security' | 'dpo' | 'general';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'positive';
  title: string;
  analysis: string;
  documentRef?: string;
  clauseRef?: string;
  recommendation?: string;
  legalBasis?: string;
  confidence: number;
}

/** Status de tarefa de remediação */
export type RemediationStatus = 'pending' | 'in_progress' | 'completed' | 'overdue';

/** Prioridade de tarefa de remediação */
export type RemediationPriority = 'critical' | 'high' | 'medium' | 'low';

/** Tarefa de remediação individual */
export interface RemediationTask {
  id: string;
  category: 'lgpd' | 'sla' | 'security' | 'dpo';
  title: string;
  description: string;
  priority: RemediationPriority;
  status: RemediationStatus;
  dueDate: string;
  createdAt: string;
  completedAt?: string;
  impact: string;
  howTo: string;
  requiredEvidence?: string;
  scoreImpact: number;
}

/** Plano de remediação completo */
export interface RemediationPlan {
  assessmentId: string;
  generatedAt: string;
  tasks: RemediationTask[];
  totalScoreGain: number;
  projectedScore: number;
  projectedLevel: RiskLevel;
  nextReassessmentDate: string;
}

/** Dados completos de uma avaliação (assessment) */
export interface Assessment {
  id: string;
  vendorId: string;
  clientId: string;
  token: string;
  status: AssessmentStatus;
  createdAt: string;
  completedAt: string | null;
  vendorProfile: VendorProfile | null;
  documents: UploadedDocument[];
  analysis: AnalysisResult | null;
}

/** Dados do token de acesso únido */
export interface AccessToken {
  assessmentId: string;
  clientId: string;
  vendorEmail: string;
  expiresAt: string;
  used: boolean;
}

/** Dados do vendor no Portal do Cliente */
export interface ClientVendorRecord {
  vendorId: string;
  companyName: string;
  sector: string;
  status: VendorStatus;
  riskScore: number;
  riskLevel: RiskLevel;
  dossierSummary: string;
  lastAssessmentDate: string;
  complianceBadges: {
    dpa: boolean;
    sec: boolean;
    lgpd: boolean;
    iso: boolean;
  };
}
