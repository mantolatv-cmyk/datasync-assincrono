// ============================================================
// DataSync Portal Assíncrono — Remediation Engine
// Generates action plans from analysis results
// ============================================================

import type {
  AnalysisResult,
  RemediationTask,
  RemediationPlan,
  RemediationPriority,
  RiskLevel,
} from './firestore-schema';

/**
 * Generates a complete remediation plan from analysis results
 */
export function generateRemediationPlan(
  assessmentId: string,
  analysis: AnalysisResult
): RemediationPlan {
  const tasks: RemediationTask[] = [];
  const now = new Date();

  // ---- LGPD Remediation Tasks ----
  const lgpd = analysis.categories.lgpdCompliance;
  if (lgpd.score < lgpd.maxScore * 0.7) {
    if (!lgpd.present) {
      tasks.push(createTask({
        category: 'lgpd',
        title: 'Criar Política de Privacidade em conformidade com a LGPD',
        description: 'Nenhuma referência à LGPD foi encontrada nos documentos. É necessário criar uma política de privacidade completa que contemple todos os princípios da Lei 13.709/2018.',
        priority: 'critical',
        impact: 'Ausência total de conformidade LGPD pode resultar em multas de até 2% do faturamento (limitado a R$50 milhões por infração).',
        howTo: '1. Contratar assessoria jurídica especializada em LGPD\n2. Mapear todos os fluxos de dados pessoais\n3. Definir bases legais para cada tratamento\n4. Documentar direitos dos titulares\n5. Publicar a política e obter assinaturas',
        requiredEvidence: 'Upload da nova Política de Privacidade (PDF)',
        scoreImpact: 25,
        daysFromNow: 30,
        now,
      }));
    } else {
      const missingFindings = lgpd.findings.filter(f => f.type === 'missing');
      if (missingFindings.length > 0) {
        tasks.push(createTask({
          category: 'lgpd',
          title: 'Complementar cláusulas LGPD faltantes na política',
          description: `Foram identificadas ${missingFindings.length} cláusulas protetivas ausentes: ${missingFindings.slice(0, 3).map(f => f.description).join('; ')}.`,
          priority: 'high',
          impact: 'Cláusulas incompletas fragilizam a posição jurídica em caso de fiscalização pela ANPD.',
          howTo: '1. Revisar o documento atual com equipe jurídica\n2. Adicionar as cláusulas identificadas como ausentes\n3. Incluir bases legais específicas para cada tratamento\n4. Detalhar os direitos dos titulares\n5. Fazer upload da versão atualizada',
          requiredEvidence: 'Upload da política atualizada com as cláusulas adicionadas',
          scoreImpact: 15,
          daysFromNow: 15,
          now,
        }));
      }
    }
  }

  // ---- DPO Remediation Tasks ----
  const dpo = analysis.categories.dpoNomination;
  if (dpo.score < dpo.maxScore * 0.7) {
    if (!dpo.present) {
      tasks.push(createTask({
        category: 'dpo',
        title: 'Nomear Encarregado de Dados (DPO)',
        description: 'Não foi identificada nomeação de DPO nos documentos. A LGPD exige que organizações que realizam tratamento de dados pessoais tenham um Encarregado nomeado.',
        priority: 'critical',
        impact: 'A ausência de DPO nomeado é uma violação direta do Art. 41 da LGPD e representa alto risco em auditorias.',
        howTo: '1. Identificar profissional qualificado (interno ou terceirizado)\n2. Formalizar a nomeação com ato interno\n3. Publicar os dados de contato do DPO\n4. Comunicar à ANPD se necessário\n5. Disponibilizar canal de comunicação acessível',
        requiredEvidence: 'Documento de nomeação do DPO e dados de contato',
        scoreImpact: 20,
        daysFromNow: 30,
        now,
      }));
    } else {
      tasks.push(createTask({
        category: 'dpo',
        title: 'Documentar canal de comunicação direto com o DPO',
        description: 'O DPO foi identificado mas o canal de comunicação direto para os titulares não está claramente documentado.',
        priority: 'medium',
        impact: 'Titulares de dados precisam ter acesso fácil ao DPO para exercício de seus direitos.',
        howTo: '1. Criar endereço de e-mail dedicado (ex: dpo@empresa.com.br)\n2. Publicar no site institucional\n3. Adicionar nos rodapés de comunicações\n4. Incluir no manual de privacidade',
        requiredEvidence: 'Captura de tela do canal publicado ou documento atualizado',
        scoreImpact: 8,
        daysFromNow: 7,
        now,
      }));
    }
  }

  // ---- SLA Remediation Tasks ----
  const sla = analysis.categories.slaPolicies;
  if (sla.score < sla.maxScore * 0.7) {
    tasks.push(createTask({
      category: 'sla',
      title: 'Definir SLA de Notificação de Incidentes',
      description: sla.present
        ? 'Os prazos de SLA para notificação de incidentes estão incompletos ou acima do recomendado pela ANPD.'
        : 'Nenhum prazo de SLA para notificação de incidentes de segurança foi encontrado nos documentos.',
      priority: sla.present ? 'high' : 'critical',
      impact: 'A ANPD recomenda notificação em prazo razoável (idealmente 48h). Prazos indefinidos podem agravar sanções em caso de vazamento.',
      howTo: '1. Definir prazo máximo de 48h para comunicação ao controlador\n2. Estabelecer plano de resposta a incidentes documentado\n3. Definir escalation matrix com responsabilidades\n4. Realizar simulações periódicas (table-top exercises)\n5. Documentar procedimentos de comunicação à ANPD',
      requiredEvidence: 'Plano de Resposta a Incidentes com SLAs definidos (PDF)',
      scoreImpact: sla.present ? 10 : 18,
      daysFromNow: 15,
      now,
    }));
  }

  // ---- Security Remediation Tasks ----
  const sec = analysis.categories.securityProtocols;
  if (sec.score < sec.maxScore * 0.7) {
    if (!sec.present) {
      tasks.push(createTask({
        category: 'security',
        title: 'Implementar e Documentar Protocolos de Segurança',
        description: 'Nenhum protocolo de segurança da informação foi documentado. É necessário estabelecer controles mínimos.',
        priority: 'critical',
        impact: 'Ausência de controles de segurança expõe dados pessoais a riscos de vazamento e pode gerar responsabilização solidária.',
        howTo: '1. Implementar criptografia (TLS 1.3 + AES-256)\n2. Estabelecer controle de acesso RBAC\n3. Criar política de backup (3-2-1)\n4. Ativar autenticação multifator (MFA)\n5. Implementar trilha de auditoria\n6. Desenvolver política de segurança formal',
        requiredEvidence: 'Política de Segurança da Informação atualizada (PDF)',
        scoreImpact: 20,
        daysFromNow: 60,
        now,
      }));
    } else {
      const missingSecFindings = sec.findings.filter(f => f.type === 'missing');
      if (missingSecFindings.length > 2) {
        tasks.push(createTask({
          category: 'security',
          title: 'Fortalecer controles de segurança existentes',
          description: `${missingSecFindings.length} controles de segurança estão ausentes ou insuficientes na documentação atual.`,
          priority: 'high',
          impact: 'Controles parciais podem criar falsa sensação de segurança. Auditores buscam cobertura completa.',
          howTo: '1. Revisar cada controle identificado como ausente\n2. Implementar criptografia em repouso se ausente\n3. Fortalecer controle de acesso\n4. Documentar políticas de backup e recovery\n5. Agendar pentest externo',
          requiredEvidence: 'Relatório de melhorias implementadas e evidências técnicas',
          scoreImpact: 12,
          daysFromNow: 45,
          now,
        }));
      }
    }
  }

  // Calculate projected improvement
  const totalScoreGain = tasks.reduce((sum, t) => sum + t.scoreImpact, 0);
  const projectedScore = Math.min(100, analysis.overallScore + totalScoreGain);
  let projectedLevel: RiskLevel = 'red';
  if (projectedScore >= 70) projectedLevel = 'green';
  else if (projectedScore >= 40) projectedLevel = 'yellow';

  // Next reassessment date based on current risk
  const reassessmentMonths = analysis.riskLevel === 'red' ? 3 : analysis.riskLevel === 'yellow' ? 6 : 12;
  const nextReassessment = new Date(now);
  nextReassessment.setMonth(nextReassessment.getMonth() + reassessmentMonths);

  return {
    assessmentId,
    generatedAt: now.toISOString(),
    tasks: tasks.sort((a, b) => priorityWeight(a.priority) - priorityWeight(b.priority)),
    totalScoreGain,
    projectedScore,
    projectedLevel,
    nextReassessmentDate: nextReassessment.toISOString(),
  };
}

// ---- Helpers ----

function createTask(opts: {
  category: RemediationTask['category'];
  title: string;
  description: string;
  priority: RemediationPriority;
  impact: string;
  howTo: string;
  requiredEvidence?: string;
  scoreImpact: number;
  daysFromNow: number;
  now: Date;
}): RemediationTask {
  const due = new Date(opts.now);
  due.setDate(due.getDate() + opts.daysFromNow);

  return {
    id: `rem-${opts.category}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    category: opts.category,
    title: opts.title,
    description: opts.description,
    priority: opts.priority,
    status: 'pending',
    dueDate: due.toISOString(),
    createdAt: opts.now.toISOString(),
    impact: opts.impact,
    howTo: opts.howTo,
    requiredEvidence: opts.requiredEvidence,
    scoreImpact: opts.scoreImpact,
  };
}

function priorityWeight(p: RemediationPriority): number {
  return { critical: 0, high: 1, medium: 2, low: 3 }[p];
}
