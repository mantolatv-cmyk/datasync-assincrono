'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useData, type UploadState } from '@/contexts/DataContext';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import StepWizard from '@/components/StepWizard';
import FileUploader from '@/components/FileUploader';
import ComplianceCopilot from '@/components/ComplianceCopilot';
import type { VendorProfile, QuestionnaireAnswers, DocumentType, Sector } from '@/lib/firestore-schema';
import { SECTORS } from '@/lib/firestore-schema';

const STEPS = [
  { number: 1, label: 'Cadastro' },
  { number: 2, label: 'Documentos' },
  { number: 3, label: 'Questionário' },
  { number: 4, label: 'Revisão' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const {
    auth,
    currentStep,
    setCurrentStep,
    vendorProfile,
    updateVendorProfile,
    uploads,
    uploadDocument,
    allDocumentsUploaded,
    questionnaireAnswers,
    updateQuestionnaire,
    triggerAnalysis,
    isAnalyzing,
  } = useData();

  // Redirect if not authenticated
  useEffect(() => {
    if (!auth.isAuthenticated) {
      router.push('/');
    }
  }, [auth.isAuthenticated, router]);

  if (!auth.isAuthenticated) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <Header />

      <main className="main-content">
        <div className="page-container">
          {/* Page Title */}
          <div style={{ marginBottom: '8px' }}>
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
              MÓDULO DE HOMOLOGAÇÃO
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Formulário de Homologação
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
              Preencha as informações e envie os documentos obrigatórios para avaliação de conformidade.
            </p>
          </div>

          {/* Step Wizard */}
          <div style={{ marginTop: '32px' }}>
            <StepWizard steps={STEPS} currentStep={currentStep}>
              {currentStep === 0 && (
                <Step1CadastroForm
                  vendorProfile={vendorProfile}
                  onSave={(profile) => {
                    updateVendorProfile(profile);
                    setCurrentStep(1);
                  }}
                />
              )}
              {currentStep === 1 && (
                <Step2DocumentUpload
                  uploads={uploads}
                  uploadDocument={uploadDocument}
                  allDocumentsUploaded={allDocumentsUploaded}
                  onNext={() => setCurrentStep(2)}
                  onBack={() => setCurrentStep(0)}
                />
              )}
              {currentStep === 2 && (
                <Step3Questionnaire
                  questionnaire={questionnaireAnswers}
                  onSave={(answers) => {
                    updateQuestionnaire(answers);
                    setCurrentStep(3);
                  }}
                  onBack={() => setCurrentStep(1)}
                />
              )}
              {currentStep === 3 && (
                <Step4Review
                  vendorProfile={vendorProfile}
                  uploads={uploads}
                  questionnaire={questionnaireAnswers}
                  isAnalyzing={isAnalyzing}
                  onSubmit={async () => {
                    await triggerAnalysis();
                    router.push('/status');
                  }}
                  onBack={() => setCurrentStep(2)}
                />
              )}
            </StepWizard>
          </div>
        </div>
      </main>
      <ComplianceCopilot />
    </div>
  );
}

// ============================================================
// Step 1: Dados Cadastrais
// ============================================================
function Step1CadastroForm({
  vendorProfile,
  onSave,
}: {
  vendorProfile: VendorProfile | null;
  onSave: (profile: VendorProfile) => void;
}) {
  const [cnpj, setCnpj] = useState(vendorProfile?.cnpj || '');
  const [razaoSocial, setRazaoSocial] = useState(vendorProfile?.razaoSocial || '');
  const [setor, setSetor] = useState<Sector>(vendorProfile?.setor || 'Tecnologia');
  const [nome, setNome] = useState(vendorProfile?.responsavel?.nome || '');
  const [email, setEmail] = useState(vendorProfile?.responsavel?.email || '');
  const [telefone, setTelefone] = useState(vendorProfile?.responsavel?.telefone || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!cnpj.trim()) newErrors.cnpj = 'CNPJ é obrigatório';
    if (!razaoSocial.trim()) newErrors.razaoSocial = 'Razão Social é obrigatória';
    if (!nome.trim()) newErrors.nome = 'Nome do responsável é obrigatório';
    if (!email.trim()) newErrors.email = 'E-mail é obrigatório';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      cnpj,
      razaoSocial,
      setor,
      responsavel: { nome, email, telefone },
      questionnaireAnswers: {} as QuestionnaireAnswers,
    });
  };

  const formatCNPJ = (value: string) => {
    const nums = value.replace(/\D/g, '').slice(0, 14);
    return nums
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  };

  return (
    <form onSubmit={handleSubmit} id="step1-cadastro-form">
      <div className="card" style={{ maxWidth: '720px', margin: '0 auto' }}>
        <div className="card-title" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.3rem' }}>🏢</span>
          Dados Cadastrais da Empresa
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="input-cnpj">CNPJ</label>
            <input
              id="input-cnpj"
              type="text"
              placeholder="00.000.000/0001-00"
              value={cnpj}
              onChange={(e) => setCnpj(formatCNPJ(e.target.value))}
            />
            {errors.cnpj && <div className="form-error">{errors.cnpj}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="input-razao-social">Razão Social</label>
            <input
              id="input-razao-social"
              type="text"
              placeholder="Nome completo da empresa"
              value={razaoSocial}
              onChange={(e) => setRazaoSocial(e.target.value)}
            />
            {errors.razaoSocial && <div className="form-error">{errors.razaoSocial}</div>}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="input-setor">Setor de Atuação</label>
          <select
            id="input-setor"
            value={setor}
            onChange={(e) => setSetor(e.target.value as Sector)}
          >
            {SECTORS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div style={{
          fontSize: '0.7rem',
          fontWeight: 700,
          color: 'var(--text-tertiary)',
          textTransform: 'uppercase',
          letterSpacing: '1.5px',
          margin: '24px 0 16px',
          paddingBottom: '8px',
          borderBottom: '1px solid var(--border-primary)',
        }}>
          Responsável pela Conformidade
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="input-nome">Nome Completo</label>
            <input
              id="input-nome"
              type="text"
              placeholder="Nome do responsável"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
            {errors.nome && <div className="form-error">{errors.nome}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="input-email">E-mail Corporativo</label>
            <input
              id="input-email"
              type="email"
              placeholder="responsavel@empresa.com.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="input-telefone">Telefone</label>
          <input
            id="input-telefone"
            type="tel"
            placeholder="(11) 90000-0000"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            style={{ maxWidth: '340px' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
          <button className="btn btn-primary btn-lg" type="submit" id="step1-next-btn">
            Avançar
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>
      </div>
    </form>
  );
}

// ============================================================
// Step 2: Upload de Documentos
// ============================================================
function Step2DocumentUpload({
  uploads,
  uploadDocument,
  allDocumentsUploaded,
  onNext,
  onBack,
}: {
  uploads: UploadState;
  uploadDocument: (docType: DocumentType, file: File) => Promise<void>;
  allDocumentsUploaded: boolean;
  onNext: () => void;
  onBack: () => void;
}) {
  const docTypes: DocumentType[] = ['privacy_policy', 'lgpd_terms', 'certifications', 'dpa'];

  return (
    <div id="step2-upload-form" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.3rem' }}>📄</span>
          Upload de Documentos Obrigatórios
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '8px' }}>
          Envie os documentos em formato <strong style={{ color: 'var(--accent-primary)' }}>PDF</strong> (máximo 10MB por arquivo). 
          Todos os 4 documentos são obrigatórios para prosseguir.
        </p>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginTop: '12px',
          padding: '8px 16px',
          background: 'var(--accent-primary-dim)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.8rem',
          color: 'var(--accent-primary)',
        }}>
          🔒 Todos os arquivos são criptografados e armazenados em bucket seguro Firebase Storage.
        </div>
      </div>

      <div className="grid-2">
        {docTypes.map((docType) => (
          <FileUploader
            key={docType}
            docType={docType}
            onUpload={uploadDocument}
            uploaded={!!uploads[docType]}
            fileName={uploads[docType]?.fileName}
          />
        ))}
      </div>

      {/* Progress */}
      <div className="card" style={{ marginTop: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Progresso de Upload</span>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
            {Object.values(uploads).filter(Boolean).length}/4 documentos
          </span>
        </div>
        <div style={{
          height: '6px',
          background: 'var(--border-primary)',
          borderRadius: '3px',
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${(Object.values(uploads).filter(Boolean).length / 4) * 100}%`,
            height: '100%',
            background: allDocumentsUploaded ? 'var(--status-green)' : 'var(--accent-primary)',
            borderRadius: '3px',
            transition: 'width 0.5s ease',
            boxShadow: `0 0 8px ${allDocumentsUploaded ? 'var(--status-green)' : 'var(--accent-primary)'}`,
          }} />
        </div>
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
        <button className="btn btn-ghost" onClick={onBack} id="step2-back-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Voltar
        </button>
        <button
          className="btn btn-primary btn-lg"
          onClick={onNext}
          disabled={!allDocumentsUploaded}
          style={{ opacity: allDocumentsUploaded ? 1 : 0.5 }}
          id="step2-next-btn"
        >
          Avançar
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// ============================================================
// Step 3: Questionário de Conformidade
// ============================================================
function Step3Questionnaire({
  questionnaire,
  onSave,
  onBack,
}: {
  questionnaire: QuestionnaireAnswers | null;
  onSave: (answers: QuestionnaireAnswers) => void;
  onBack: () => void;
}) {
  const [answers, setAnswers] = useState<QuestionnaireAnswers>(questionnaire || {
    hasDPO: false,
    dpoName: '',
    dpoContact: '',
    hasIncidentPlan: false,
    incidentSLA: '',
    usesEncryption: false,
    encryptionDetails: '',
    hasAccessControl: false,
    hasBackupPolicy: false,
    hasAuditTrail: false,
    hasDataRetentionPolicy: false,
    employeeTraining: false,
    lastAuditDate: '',
  });

  const update = (key: keyof QuestionnaireAnswers, value: boolean | string) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(answers);
  };

  const BooleanQuestion = ({ label, field, detail, detailField, detailPlaceholder }: {
    label: string;
    field: keyof QuestionnaireAnswers;
    detail?: string;
    detailField?: keyof QuestionnaireAnswers;
    detailPlaceholder?: string;
  }) => (
    <div style={{
      padding: '16px',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border-primary)',
      background: 'var(--bg-card)',
      marginBottom: '12px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{label}</span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={`btn btn-sm ${answers[field] ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => update(field, true)}
            style={{ minWidth: '60px' }}
          >
            Sim
          </button>
          <button
            type="button"
            className={`btn btn-sm ${!answers[field] ? 'btn-danger' : 'btn-ghost'}`}
            onClick={() => update(field, false)}
            style={{ minWidth: '60px' }}
          >
            Não
          </button>
        </div>
      </div>
      {answers[field] && detailField && (
        <div style={{ marginTop: '12px' }}>
          <label className="form-label" style={{ fontSize: '0.75rem' }}>{detail}</label>
          <input
            type="text"
            placeholder={detailPlaceholder}
            value={(answers[detailField] as string) || ''}
            onChange={(e) => update(detailField, e.target.value)}
          />
        </div>
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} id="step3-questionnaire-form" style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div className="card">
        <div className="card-title" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.3rem' }}>📝</span>
          Questionário de Conformidade
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '24px' }}>
          Responda às perguntas sobre as práticas de segurança e privacidade da sua organização.
          Essas respostas complementam a análise documental.
        </p>

        {/* DPO Section */}
        <div style={{
          fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)',
          textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '12px',
        }}>
          Encarregado de Dados (DPO)
        </div>

        <BooleanQuestion
          label="Sua organização possui DPO (Encarregado de Dados) nomeado?"
          field="hasDPO"
          detail="Nome do DPO"
          detailField="dpoName"
          detailPlaceholder="Nome completo do Encarregado"
        />

        {/* Incident Response */}
        <div style={{
          fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)',
          textTransform: 'uppercase', letterSpacing: '1.5px', margin: '24px 0 12px',
        }}>
          Resposta a Incidentes
        </div>

        <BooleanQuestion
          label="Possui plano de resposta a incidentes de segurança?"
          field="hasIncidentPlan"
          detail="SLA de notificação"
          detailField="incidentSLA"
          detailPlaceholder="Ex: 48 horas"
        />

        {/* Security Protocols */}
        <div style={{
          fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)',
          textTransform: 'uppercase', letterSpacing: '1.5px', margin: '24px 0 12px',
        }}>
          Protocolos de Segurança
        </div>

        <BooleanQuestion
          label="Utiliza criptografia para dados em trânsito e em repouso?"
          field="usesEncryption"
          detail="Detalhes da criptografia"
          detailField="encryptionDetails"
          detailPlaceholder="Ex: TLS 1.3, AES-256"
        />

        <BooleanQuestion label="Possui controle de acesso baseado em papéis (RBAC)?" field="hasAccessControl" />
        <BooleanQuestion label="Possui política de backup e recuperação?" field="hasBackupPolicy" />
        <BooleanQuestion label="Mantém trilha de auditoria de acessos a dados?" field="hasAuditTrail" />
        <BooleanQuestion label="Possui política de retenção e descarte de dados?" field="hasDataRetentionPolicy" />
        <BooleanQuestion label="Realiza treinamento de privacidade para funcionários?" field="employeeTraining" />

        {/* Last Audit */}
        <div className="form-group" style={{ marginTop: '16px' }}>
          <label className="form-label" htmlFor="input-audit-date">Data da Última Auditoria de Segurança</label>
          <input
            id="input-audit-date"
            type="date"
            value={answers.lastAuditDate || ''}
            onChange={(e) => update('lastAuditDate', e.target.value)}
            style={{ maxWidth: '240px' }}
          />
        </div>
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
        <button type="button" className="btn btn-ghost" onClick={onBack} id="step3-back-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Voltar
        </button>
        <button type="submit" className="btn btn-primary btn-lg" id="step3-next-btn">
          Avançar para Revisão
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
      </div>
    </form>
  );
}

// ============================================================
// Step 4: Revisão e Envio
// ============================================================
function Step4Review({
  vendorProfile,
  uploads,
  questionnaire,
  isAnalyzing,
  onSubmit,
  onBack,
}: {
  vendorProfile: VendorProfile | null;
  uploads: UploadState;
  questionnaire: QuestionnaireAnswers | null;
  isAnalyzing: boolean;
  onSubmit: () => Promise<void>;
  onBack: () => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await onSubmit();
  };

  const docLabels: Record<string, string> = {
    privacy_policy: 'Política de Privacidade',
    lgpd_terms: 'Termos LGPD',
    certifications: 'Certificações',
    dpa: 'DPA',
  };

  const yesNo = (val: boolean | undefined) => val ? (
    <span style={{ color: 'var(--status-green)' }}>✅ Sim</span>
  ) : (
    <span style={{ color: 'var(--status-red)' }}>❌ Não</span>
  );

  return (
    <div id="step4-review" style={{ maxWidth: '720px', margin: '0 auto' }}>
      {/* Company Info */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <span>🏢</span> Dados Cadastrais
        </div>
        {vendorProfile && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.9rem' }}>
            <div><span className="text-tertiary">CNPJ:</span> <strong>{vendorProfile.cnpj}</strong></div>
            <div><span className="text-tertiary">Razão Social:</span> <strong>{vendorProfile.razaoSocial}</strong></div>
            <div><span className="text-tertiary">Setor:</span> <strong>{vendorProfile.setor}</strong></div>
            <div><span className="text-tertiary">Responsável:</span> <strong>{vendorProfile.responsavel.nome}</strong></div>
            <div><span className="text-tertiary">E-mail:</span> <strong>{vendorProfile.responsavel.email}</strong></div>
            <div><span className="text-tertiary">Telefone:</span> <strong>{vendorProfile.responsavel.telefone || '—'}</strong></div>
          </div>
        )}
      </div>

      {/* Documents */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <span>📄</span> Documentos Enviados
        </div>
        {Object.entries(uploads).map(([key, doc]) => (
          <div key={key} style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 0',
            borderBottom: '1px solid var(--border-primary)',
            fontSize: '0.9rem',
          }}>
            <span>{docLabels[key] || key}</span>
            {doc ? (
              <span style={{ color: 'var(--status-green)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                ✅ {doc.fileName}
              </span>
            ) : (
              <span style={{ color: 'var(--status-red)' }}>❌ Não enviado</span>
            )}
          </div>
        ))}
      </div>

      {/* Questionnaire Summary */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <span>📝</span> Questionário
        </div>
        {questionnaire && (
          <div style={{ fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-primary)' }}>
              <span>DPO Nomeado</span>{yesNo(questionnaire.hasDPO)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-primary)' }}>
              <span>Plano de Incidentes</span>{yesNo(questionnaire.hasIncidentPlan)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-primary)' }}>
              <span>Criptografia</span>{yesNo(questionnaire.usesEncryption)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-primary)' }}>
              <span>Controle de Acesso</span>{yesNo(questionnaire.hasAccessControl)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-primary)' }}>
              <span>Backup</span>{yesNo(questionnaire.hasBackupPolicy)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span>Trilha de Auditoria</span>{yesNo(questionnaire.hasAuditTrail)}
            </div>
          </div>
        )}
      </div>

      {/* Submit Warning */}
      <div className="card" style={{
        borderColor: 'rgba(255, 170, 0, 0.2)',
        background: 'var(--status-yellow-bg)',
        marginBottom: '24px',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <span style={{ fontSize: '1.5rem' }}>⚠️</span>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--status-yellow)', marginBottom: '4px' }}>
              Atenção
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Ao enviar, os documentos serão submetidos à <strong>Varredura Sistêmica</strong> do DataSync Engine v3.0. 
              A Inteligência Artificial analisará todas as cláusulas protetivas e calculará o Score de Risco automaticamente.
              Este processo é irreversível.
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button type="button" className="btn btn-ghost" onClick={onBack} disabled={isSubmitting} id="step4-back-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Voltar
        </button>
        <button
          className="btn btn-primary btn-lg"
          onClick={handleSubmit}
          disabled={isSubmitting || isAnalyzing}
          id="step4-submit-btn"
          style={{ minWidth: '240px' }}
        >
          {isSubmitting || isAnalyzing ? (
            <>
              <div className="loading-spinner" />
              {isAnalyzing ? 'Analisando com IA...' : 'Enviando...'}
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 2L11 13"/>
                <path d="M22 2L15 22L11 13L2 9L22 2Z"/>
              </svg>
              Enviar para Análise
            </>
          )}
        </button>
      </div>
    </div>
  );
}
