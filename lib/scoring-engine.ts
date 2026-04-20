// ============================================================
// DataSync Portal Assíncrono — Scoring Engine
// Motor de Scoring Algorítmico para Risco de Terceiros (TPRM)
// ============================================================

import type { AnalysisResult, CategoryAnalysis, Finding, RiskLevel } from './firestore-schema';

/**
 * Matriz de Pesos por Categoria
 * Total: 100 pontos
 */
const CATEGORY_WEIGHTS = {
  lgpdCompliance: 35,     // 35% — Adequação à LGPD
  slaPolicies: 20,        // 20% — SLA de Incidentes
  securityProtocols: 25,  // 25% — Protocolos de Segurança
  dpoNomination: 20,      // 20% — DPO Nomeado
} as const;

/**
 * Limites para classificação de risco
 */
const RISK_THRESHOLDS = {
  green: 70,   // >= 70: Aprovado (Baixo Risco)
  yellow: 40,  // >= 40: Atenção (Risco Moderado)
  // < 40: Bloqueado (Risco Crítico)
} as const;

/**
 * Interface do texto extraído estruturado para análise
 */
export interface ExtractedTextData {
  fullText: string;
  documentType: string;
  pageCount?: number;
}

/**
 * Padrões de busca para análise de conformidade LGPD
 */
const ANALYSIS_PATTERNS = {
  lgpd: {
    keywords: [
      'LGPD', 'Lei 13.709', 'Lei Geral de Proteção de Dados',
      'proteção de dados', 'dados pessoais', 'dado pessoal',
      'base legal', 'bases legais', 'consentimento',
      'legítimo interesse', 'execução de contrato',
      'titular de dados', 'titulares', 'controlador', 'operador',
      'tratamento de dados', 'finalidade', 'necessidade', 'adequação',
      'direitos do titular', 'eliminação de dados', 'portabilidade',
      'ANPD', 'Autoridade Nacional',
    ],
    criticalClauses: [
      'adequação à LGPD',
      'tratamento de dados pessoais',
      'direitos dos titulares',
      'revogação de consentimento',
      'base legal para tratamento',
      'princípios de tratamento',
      'transferência internacional',
    ],
    penaltyForAbsence: 35, // Perda total da categoria
  },
  sla: {
    keywords: [
      'SLA', 'Service Level Agreement', 'nível de serviço',
      'incidente', 'incidentes de segurança', 'vazamento',
      'notificação', 'comunicação', 'violação de dados',
      'prazo', '48 horas', '48h', '72 horas', '72h',
      'ANPD', 'comunicação ao controlador',
      'plano de resposta', 'tempo de resposta',
      'breach notification', 'data breach',
    ],
    criticalClauses: [
      'notificação de incidente',
      'plano de resposta a incidentes',
      'comunicação ao controlador',
      'prazo de comunicação',
      'prazo razoável',
    ],
    penaltyForAbsence: 15,
  },
  security: {
    keywords: [
      'criptografia', 'encryption', 'AES', 'TLS', 'SSL',
      'controle de acesso', 'autenticação', 'autorização',
      'firewall', 'WAF', 'IDS', 'IPS',
      'backup', 'recuperação', 'disaster recovery', 'continuidade',
      'auditoria', 'log', 'logs de acesso', 'trilha de auditoria',
      'ISO 27001', 'ISO 27002', 'SOC 2', 'SOC2',
      'pentest', 'teste de penetração', 'vulnerabilidade',
      'antivírus', 'antimalware', 'EDR',
      '2FA', 'MFA', 'multifator', 'segundo fator',
      'segmentação de rede', 'VPN', 'hardening',
    ],
    criticalClauses: [
      'política de segurança da informação',
      'gestão de acessos',
      'criptografia em trânsito',
      'criptografia em repouso',
      'controle de acesso baseado em papéis',
      'gestão de vulnerabilidades',
    ],
    penaltyForAbsence: 15,
  },
  dpo: {
    keywords: [
      'DPO', 'Data Protection Officer', 'encarregado',
      'Encarregado de Dados', 'encarregado de proteção',
      'canal de comunicação', 'canal de privacidade',
      'ouvidoria', 'privacidade@', 'dpo@',
      'contato do encarregado', 'titular pode contatar',
    ],
    criticalClauses: [
      'nomeação de DPO',
      'encarregado nomeado',
      'canal direto de comunicação',
      'contato do DPO',
      'dados do encarregado',
    ],
    penaltyForAbsence: 20,
  },
} as const;

/**
 * Analisa um texto extraído de PDF contra os padrões de conformidade
 */
function analyzeCategory(
  text: string,
  categoryKey: keyof typeof ANALYSIS_PATTERNS,
  maxScore: number
): CategoryAnalysis {
  const patterns = ANALYSIS_PATTERNS[categoryKey];
  const textLower = text.toLowerCase();
  const findings: Finding[] = [];

  let keywordsFound = 0;
  let clausesFound = 0;

  // Busca por keywords
  for (const keyword of patterns.keywords) {
    const kwLower = keyword.toLowerCase();
    if (textLower.includes(kwLower)) {
      keywordsFound++;
      // Extrai contexto (quote) ao redor da keyword
      const idx = textLower.indexOf(kwLower);
      const start = Math.max(0, idx - 60);
      const end = Math.min(text.length, idx + keyword.length + 60);
      const quote = text.substring(start, end).trim().replace(/\s+/g, ' ');

      findings.push({
        type: 'found',
        description: `Menção encontrada: "${keyword}"`,
        quote: `...${quote}...`,
        severity: 'low',
      });
    }
  }

  // Busca por cláusulas críticas
  for (const clause of patterns.criticalClauses) {
    const clauseLower = clause.toLowerCase();
    if (textLower.includes(clauseLower)) {
      clausesFound++;
      findings.push({
        type: 'found',
        description: `Cláusula protetiva identificada: "${clause}"`,
        severity: 'low',
      });
    } else {
      findings.push({
        type: 'missing',
        description: `Cláusula protetiva ausente: "${clause}"`,
        severity: clausesFound === 0 ? 'critical' : 'high',
      });
    }
  }

  // Calcula score da categoria
  const totalPatterns = patterns.keywords.length + patterns.criticalClauses.length;
  const foundPatterns = keywordsFound + clausesFound;
  const present = keywordsFound > 0 || clausesFound > 0;

  let score: number;
  if (!present) {
    // Nenhuma menção → penalidade total
    score = 0;
    findings.unshift({
      type: 'missing',
      description: `ALERTA CRÍTICO: Nenhuma menção encontrada nesta categoria.`,
      severity: 'critical',
    });
  } else {
    // Score proporcional com peso extra para cláusulas críticas
    const keywordRatio = keywordsFound / patterns.keywords.length;
    const clauseRatio = patterns.criticalClauses.length > 0
      ? clausesFound / patterns.criticalClauses.length
      : 0;

    // Cláusulas valem 60%, keywords valem 40%
    const rawRatio = (clauseRatio * 0.6) + (keywordRatio * 0.4);
    score = Math.round(rawRatio * maxScore);

    // Penalização: se menos de 30% das cláusulas críticas foram encontradas
    if (clauseRatio < 0.3 && patterns.criticalClauses.length > 0) {
      score = Math.round(score * 0.5);
      findings.push({
        type: 'partial',
        description: `Cobertura insuficiente de cláusulas protetivas (${Math.round(clauseRatio * 100)}%).`,
        severity: 'high',
      });
    }
  }

  return {
    score: Math.min(score, maxScore),
    maxScore,
    present,
    findings,
  };
}

/**
 * Calcula o Risk Score completo a partir dos textos extraídos
 */
export function calculateRiskScore(documents: ExtractedTextData[]): AnalysisResult {
  // Concatena todos os textos dos documentos
  const fullText = documents.map(d => d.fullText).join('\n\n--- DOCUMENTO SEGUINTE ---\n\n');

  // Analisa cada categoria
  const lgpdCompliance = analyzeCategory(fullText, 'lgpd', CATEGORY_WEIGHTS.lgpdCompliance);
  const slaPolicies = analyzeCategory(fullText, 'sla', CATEGORY_WEIGHTS.slaPolicies);
  const securityProtocols = analyzeCategory(fullText, 'security', CATEGORY_WEIGHTS.securityProtocols);
  const dpoNomination = analyzeCategory(fullText, 'dpo', CATEGORY_WEIGHTS.dpoNomination);

  // Score global
  const overallScore = lgpdCompliance.score + slaPolicies.score + securityProtocols.score + dpoNomination.score;

  // Classifica nível de risco
  let riskLevel: RiskLevel;
  if (overallScore >= RISK_THRESHOLDS.green) {
    riskLevel = 'green';
  } else if (overallScore >= RISK_THRESHOLDS.yellow) {
    riskLevel = 'yellow';
  } else {
    riskLevel = 'red';
  }

  // Identifica gaps críticos
  const criticalGaps: string[] = [];
  if (!lgpdCompliance.present) criticalGaps.push('Ausência total de referência à LGPD nos documentos fornecidos.');
  if (!dpoNomination.present) criticalGaps.push('Nenhum DPO (Encarregado de Dados) identificado ou nomeado.');
  if (!slaPolicies.present) criticalGaps.push('Sem definição de SLAs para notificação de incidentes de segurança.');
  if (!securityProtocols.present) criticalGaps.push('Nenhum protocolo de segurança da informação documentado.');
  if (lgpdCompliance.score < CATEGORY_WEIGHTS.lgpdCompliance * 0.3) {
    criticalGaps.push('Cobertura de conformidade LGPD criticamente baixa.');
  }

  // Gera recomendações
  const recommendations: string[] = [];
  if (lgpdCompliance.score < CATEGORY_WEIGHTS.lgpdCompliance * 0.7) {
    recommendations.push('Revisar e fortalecer a política de privacidade com menções explícitas à LGPD, bases legais e direitos dos titulares.');
  }
  if (slaPolicies.score < CATEGORY_WEIGHTS.slaPolicies * 0.7) {
    recommendations.push('Definir prazos claros de SLA para notificação de incidentes (recomendado: 48h conforme ANPD).');
  }
  if (securityProtocols.score < CATEGORY_WEIGHTS.securityProtocols * 0.7) {
    recommendations.push('Implementar e documentar protocolos de segurança (criptografia, controle de acesso, backup, auditoria).');
  }
  if (dpoNomination.score < CATEGORY_WEIGHTS.dpoNomination * 0.7) {
    recommendations.push('Nomear formalmente um DPO (Encarregado de Dados) e disponibilizar canal direto de comunicação.');
  }

  // Gera dossiê executivo
  const dossierText = generateDossier(overallScore, riskLevel, {
    lgpdCompliance,
    slaPolicies,
    securityProtocols,
    dpoNomination,
  }, criticalGaps, recommendations);

  return {
    overallScore,
    riskLevel,
    analyzedAt: new Date().toISOString(),
    categories: {
      lgpdCompliance,
      slaPolicies,
      securityProtocols,
      dpoNomination,
    },
    criticalGaps,
    recommendations,
    dossierText,
  };
}

/**
 * Gera o texto do dossiê analítico executivo
 */
function generateDossier(
  score: number,
  level: RiskLevel,
  categories: AnalysisResult['categories'],
  gaps: string[],
  recommendations: string[]
): string {
  const levelLabels = {
    green: 'APROVADO — Baixo Risco Regulatório',
    yellow: 'ATENÇÃO — Risco Moderado',
    red: 'BLOQUEADO — Risco Crítico de Passivo Regulatório',
  };

  const lines: string[] = [
    `═══════════════════════════════════════════════════`,
    `DOSSIÊ ANALÍTICO DE CONFORMIDADE — DataSync TPRM`,
    `═══════════════════════════════════════════════════`,
    ``,
    `Data da Análise: ${new Date().toLocaleDateString('pt-BR')}`,
    `Score de Risco: ${score}/100`,
    `Classificação: ${levelLabels[level]}`,
    ``,
    `── DETALHAMENTO POR CATEGORIA ──`,
    ``,
    `[LGPD] Adequação à LGPD: ${categories.lgpdCompliance.score}/${categories.lgpdCompliance.maxScore} pontos`,
    `[SLA]  SLA de Incidentes: ${categories.slaPolicies.score}/${categories.slaPolicies.maxScore} pontos`,
    `[SEC]  Protocolos de Segurança: ${categories.securityProtocols.score}/${categories.securityProtocols.maxScore} pontos`,
    `[DPO]  DPO Nomeado: ${categories.dpoNomination.score}/${categories.dpoNomination.maxScore} pontos`,
    ``,
  ];

  if (gaps.length > 0) {
    lines.push(`── GAPS CRÍTICOS IDENTIFICADOS ──`, ``);
    gaps.forEach((gap, i) => lines.push(`  ${i + 1}. ${gap}`));
    lines.push(``);
  }

  if (recommendations.length > 0) {
    lines.push(`── RECOMENDAÇÕES ──`, ``);
    recommendations.forEach((rec, i) => lines.push(`  ${i + 1}. ${rec}`));
    lines.push(``);
  }

  lines.push(
    `═══════════════════════════════════════════════════`,
    `Relatório gerado automaticamente pelo DataSync Engine v3.0`,
    `Este documento é confidencial e destinado exclusivamente ao departamento de compras.`,
  );

  return lines.join('\n');
}

/**
 * Determina o label de risco com base no score
 */
export function getRiskLabel(level: RiskLevel): string {
  const labels = {
    green: 'Aprovado',
    yellow: 'Atenção',
    red: 'Bloqueado',
  };
  return labels[level];
}

/**
 * Determina a cor CSS com base no nível de risco
 */
export function getRiskColor(level: RiskLevel): string {
  const colors = {
    green: 'var(--status-green)',
    yellow: 'var(--status-yellow)',
    red: 'var(--status-red)',
  };
  return colors[level];
}
