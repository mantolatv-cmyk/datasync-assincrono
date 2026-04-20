// ============================================================
// DataSync Portal Assíncrono — Deep Analysis (IA Generativa)
// Simulates LLM-powered semantic analysis of compliance docs
// ============================================================

import type { DeepInsight, AnalysisResult } from './firestore-schema';

/**
 * Generates deep semantic insights simulating LLM analysis.
 * In production, this would call Gemini/Claude API.
 */
export function generateDeepInsights(analysis: AnalysisResult): DeepInsight[] {
  const insights: DeepInsight[] = [];
  const { categories } = analysis;

  // ---- LGPD Deep Analysis ----
  if (categories.lgpdCompliance.present) {
    insights.push({
      id: 'deep-lgpd-01',
      category: 'lgpd',
      severity: categories.lgpdCompliance.score >= 25 ? 'positive' : 'high',
      title: 'Análise Semântica de Adequação à LGPD',
      analysis: categories.lgpdCompliance.score >= 25
        ? 'O documento demonstra conhecimento substancial da LGPD. As bases legais para tratamento de dados são mencionadas de forma explícita, incluindo consentimento (Art. 7º, I) e legítimo interesse (Art. 7º, IX). A política contempla a maioria dos princípios previstos no Art. 6º — finalidade, adequação, necessidade e transparência.'
        : 'Embora o documento mencione a LGPD, a abordagem é superficial. Não há mapeamento claro das bases legais utilizadas para cada tipo de tratamento. As referências são genéricas e podem não resistir a uma auditoria detalhada da ANPD.',
      documentRef: 'Política de Privacidade',
      clauseRef: 'Seções 1-3',
      recommendation: categories.lgpdCompliance.score < 25
        ? 'Recomenda-se revisão jurídica completa com mapeamento de bases legais por finalidade de tratamento.'
        : undefined,
      legalBasis: 'Art. 6º e Art. 7º da Lei 13.709/2018 (LGPD)',
      confidence: 0.92,
    });

    if (categories.lgpdCompliance.score >= 20) {
      insights.push({
        id: 'deep-lgpd-02',
        category: 'lgpd',
        severity: 'medium',
        title: 'Direitos dos Titulares — Cobertura Parcial',
        analysis: 'A política menciona direitos dos titulares conforme Art. 18 da LGPD, incluindo acesso, correção e eliminação. Porém, não foram identificadas referências explícitas ao direito de portabilidade (Art. 18, V) e à revisão de decisões automatizadas (Art. 20). Adicionalmente, o procedimento para exercício dos direitos não especifica prazo de resposta — a ANPD recomenda até 15 dias.',
        documentRef: 'Política de Privacidade',
        clauseRef: 'Seção 3 — Direitos dos Titulares',
        recommendation: 'Incluir menção explícita ao direito de portabilidade e definir prazo de resposta de até 15 dias úteis para solicitações de titulares.',
        legalBasis: 'Art. 18 e Art. 20 da LGPD',
        confidence: 0.88,
      });
    }

    insights.push({
      id: 'deep-lgpd-03',
      category: 'lgpd',
      severity: 'high',
      title: 'Transferência Internacional de Dados',
      analysis: 'Não foi identificada cláusula específica sobre transferência internacional de dados. Se a organização utiliza serviços em nuvem com servidores fora do Brasil (AWS us-east, Azure West Europe, etc.), há risco de não conformidade com o Art. 33 da LGPD, que exige mecanismos específicos como cláusulas-padrão contratuais, consentimento específico ou adequação do país de destino.',
      documentRef: 'Política de Privacidade + DPA',
      recommendation: 'Mapear todos os fluxos transfronteiriços de dados e implementar cláusulas contratuais padrão (SCCs) ou obter consentimento específico e destacado dos titulares.',
      legalBasis: 'Art. 33 a 36 da LGPD',
      confidence: 0.85,
    });
  } else {
    insights.push({
      id: 'deep-lgpd-00',
      category: 'lgpd',
      severity: 'critical',
      title: 'ALERTA: Ausência Total de Framework LGPD',
      analysis: 'A análise semântica profunda não identificou nenhuma estrutura de conformidade com a LGPD nos documentos fornecidos. Isso representa um risco regulatório grave. A organização pode estar operando sem amparo legal para tratamento de dados pessoais, sujeita a sanções administrativas que incluem multas de até 2% do faturamento bruto, limitadas a R$50 milhões por infração, além de publicização da infração e suspensão do exercício de atividades de tratamento.',
      recommendation: 'URGENTE: Contratar consultoria especializada em LGPD para implementação integral do programa de conformidade em até 30 dias.',
      legalBasis: 'Art. 52 da LGPD — Sanções Administrativas',
      confidence: 0.97,
    });
  }

  // ---- SLA Deep Analysis ----
  if (categories.slaPolicies.present) {
    insights.push({
      id: 'deep-sla-01',
      category: 'sla',
      severity: categories.slaPolicies.score >= 14 ? 'positive' : 'medium',
      title: 'Plano de Resposta a Incidentes',
      analysis: categories.slaPolicies.score >= 14
        ? 'O documento estabelece prazo de 48 horas para comunicação de incidentes ao controlador, alinhado com as melhores práticas internacionais (GDPR: 72h, LGPD: prazo razoável). O plano de resposta inclui definição de papéis, procedimentos de contenção e comunicação à ANPD. Esta maturidade é destacável no cenário B2B nacional.'
        : 'Embora existam referências a incidentes de segurança, os prazos definidos são vagos (ex: "prazo razoável" sem quantificação). A ANPD tem demonstrado preferência por prazos objetivos em suas fiscalizações. A ausência de métricas claras pode ser interpretada como falta de preparo.',
      documentRef: 'Política de Privacidade',
      clauseRef: 'Seção 6 — Incidentes de Segurança',
      recommendation: categories.slaPolicies.score < 14
        ? 'Definir SLA objetivo de 48h para comunicação e implementar procedimento documentado de resposta com checklist operacional.'
        : undefined,
      legalBasis: 'Art. 48 da LGPD — Comunicação de Incidente',
      confidence: 0.90,
    });
  }

  // ---- Security Deep Analysis ----
  if (categories.securityProtocols.present) {
    insights.push({
      id: 'deep-sec-01',
      category: 'security',
      severity: categories.securityProtocols.score >= 18 ? 'positive' : 'medium',
      title: 'Maturidade do Framework de Segurança',
      analysis: categories.securityProtocols.score >= 18
        ? 'A documentação revela um framework de segurança maduro com múltiplas camadas: criptografia em trânsito (TLS 1.3) e repouso (AES-256), controle de acesso baseado em papéis (RBAC), MFA obrigatório e trilha de auditoria. A menção à ISO 27001 sugere certificação formal, o que é um forte indicador de maturidade para cadeias de suprimentos B2B.'
        : 'Os controles de segurança documentados são parciais. Foram identificadas lacunas em áreas críticas que poderiam ser exploradas em um ataque direcionado. A cobertura atual pode atender requisitos básicos mas não alcança o nível esperado para fornecedores com acesso a dados sensíveis.',
      documentRef: 'Política de Segurança da Informação',
      clauseRef: 'Seção 4 — Segurança da Informação',
      legalBasis: 'Art. 46 da LGPD — Medidas de Segurança',
      confidence: 0.87,
    });

    insights.push({
      id: 'deep-sec-02',
      category: 'security',
      severity: 'medium',
      title: 'Análise de Criptografia e Controle de Acesso',
      analysis: 'A menção à criptografia TLS 1.3 em trânsito e AES-256 em repouso demonstra aderência aos padrões atuais da indústria. No entanto, a análise semântica não identificou referências a gestão de chaves criptográficas (key management), rotação de chaves ou uso de HSM (Hardware Security Module). Para fornecedores Tier-1, a gestão do ciclo de vida das chaves é um controle essencial avaliado em auditorias SOC 2 Type II.',
      documentRef: 'Política de Segurança da Informação',
      recommendation: 'Documentar política de gestão de chaves criptográficas, incluindo procedimentos de rotação, backup e revogação.',
      confidence: 0.83,
    });
  }

  // ---- DPO Deep Analysis ----
  if (categories.dpoNomination.present) {
    insights.push({
      id: 'deep-dpo-01',
      category: 'dpo',
      severity: categories.dpoNomination.score >= 14 ? 'positive' : 'medium',
      title: 'Governança de Dados — Encarregado (DPO)',
      analysis: categories.dpoNomination.score >= 14
        ? 'O Encarregado de Dados está formalmente nomeado com dados de contato publicados (e-mail dedicado e telefone direto). A existência de canal de comunicação acessível ao público é um requisito explícito do Art. 41 da LGPD e demonstra maturidade na governança de dados. O DPO identificado aparenta ter autonomia funcional, o que é uma boa prática reconhecida pela ANPD.'
        : 'Embora exista referência ao DPO, as informações estão incompletas. A ANPD exige que as informações de contato do Encarregado sejam publicadas de forma clara e acessível, preferencialmente no site institucional da organização.',
      documentRef: 'Política de Privacidade',
      clauseRef: 'Seção 5 — Encarregado de Dados',
      legalBasis: 'Art. 41 da LGPD',
      confidence: 0.91,
    });
  }

  // ---- General / Cross-cutting Insights ----
  insights.push({
    id: 'deep-general-01',
    category: 'general',
    severity: analysis.overallScore >= 70 ? 'positive' : analysis.overallScore >= 40 ? 'medium' : 'critical',
    title: 'Avaliação Geral de Maturidade — Cadeia de Suprimentos B2B',
    analysis: analysis.overallScore >= 70
      ? `Com score de ${analysis.overallScore}/100, esta organização demonstra maturidade acima da média do mercado brasileiro para gestão de dados e privacidade. O fornecedor está apto para integrar cadeias de suprimentos de setores regulados (financeiro, saúde, telecomunicações) com baixo risco de passivo regulatório para o contratante. Recomenda-se manutenção do programa com reavaliação anual.`
      : analysis.overallScore >= 40
        ? `Com score de ${analysis.overallScore}/100, a organização apresenta uma base de conformidade, mas com lacunas significativas que precisam ser endereçadas antes da homologação definitiva. Recomenda-se homologação condicional com plano de remediação de 90 dias e garantias contratuais adicionais (cláusula de indenização, direito de auditoria, SLAs específicos).`
        : `Com score de ${analysis.overallScore}/100, esta organização apresenta risco regulatório crítico para a cadeia de suprimentos. A homologação NÃO é recomendada no estado atual. Gaps fundamentais incluem: ${analysis.criticalGaps.slice(0, 2).join('; ')}. Risco de responsabilização solidária do contratante em caso de incidente envolvendo este fornecedor.`,
    recommendation: analysis.overallScore < 70
      ? 'Executar plano de remediação antes de prosseguir com a homologação.'
      : 'Manter programa de conformidade e agendar reavaliação periódica.',
    confidence: 0.94,
  });

  return insights;
}
