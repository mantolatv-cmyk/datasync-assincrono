// ============================================================
// DataSync Portal Assíncrono — Copilot Knowledge Base
// LGPD compliance Q&A and context-aware suggestions
// ============================================================

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggestions?: string[];
}

export interface CopilotSuggestion {
  question: string;
  context: string;
}

/**
 * Context-aware suggestions based on the current onboarding step
 */
export function getSuggestionsForStep(step: number): CopilotSuggestion[] {
  const suggestions: Record<number, CopilotSuggestion[]> = {
    0: [
      { question: 'Por que preciso informar o CNPJ?', context: 'step-cadastro' },
      { question: 'Qual o critério para classificação de setor?', context: 'step-cadastro' },
      { question: 'Quem deve ser o responsável pela conformidade?', context: 'step-cadastro' },
    ],
    1: [
      { question: 'O que é um DPA?', context: 'step-upload' },
      { question: 'Minha empresa não tem ISO 27001, o que faço?', context: 'step-upload' },
      { question: 'Qual formato e tamanho dos documentos?', context: 'step-upload' },
      { question: 'A Política de Privacidade do site serve?', context: 'step-upload' },
    ],
    2: [
      { question: 'O que é um DPO e por que preciso de um?', context: 'step-questionario' },
      { question: 'Qual SLA ideal para notificação de incidentes?', context: 'step-questionario' },
      { question: 'Que tipo de criptografia devo usar?', context: 'step-questionario' },
      { question: 'O que é controle de acesso RBAC?', context: 'step-questionario' },
    ],
    3: [
      { question: 'Como funciona a análise por IA?', context: 'step-revisao' },
      { question: 'Posso corrigir documentos depois do envio?', context: 'step-revisao' },
      { question: 'O que acontece se meu score for baixo?', context: 'step-revisao' },
    ],
  };

  return suggestions[step] || suggestions[0];
}

/**
 * Simulates AI response generation.
 * In production, this would call Gemini/Claude API.
 */
export function generateCopilotResponse(question: string): string {
  const normalizedQ = question.toLowerCase().trim();

  // Knowledge base — LGPD focused
  const responses: Array<{ patterns: string[]; answer: string }> = [
    {
      patterns: ['o que é', 'dpo', 'encarregado', 'data protection officer'],
      answer: `**DPO (Encarregado de Dados)** é o profissional responsável por atuar como canal de comunicação entre a empresa, os titulares de dados e a ANPD (Autoridade Nacional de Proteção de Dados).

📜 **Base Legal**: Art. 41 da LGPD (Lei 13.709/2018)

**Responsabilidades principais:**
• Aceitar reclamações e comunicações dos titulares
• Receber comunicações da ANPD e adotar providências
• Orientar funcionários sobre práticas de proteção de dados
• Executar as demais atribuições determinadas pelo controlador

💡 **Dica**: O DPO pode ser pessoa física ou jurídica, interno ou terceirizado. Muitas PMEs optam por DPO as a Service para reduzir custos.`,
    },
    {
      patterns: ['dpa', 'acordo de processamento', 'data processing agreement'],
      answer: `**DPA (Data Processing Agreement)** é o Acordo de Processamento de Dados firmado entre o **Controlador** e o **Operador** de dados pessoais.

📜 **Base Legal**: Art. 39 da LGPD

**O DPA deve conter:**
• Finalidades específicas do tratamento
• Duração do tratamento
• Tipos de dados pessoais tratados
• Obrigações do operador
• Medidas de segurança adotadas
• Regras para subcontratação
• Procedimentos para devolver ou eliminar dados

⚠️ **Importante**: Sem DPA, o controlador pode ser responsabilizado solidariamente por violações cometidas pelo operador.`,
    },
    {
      patterns: ['sla', 'incidente', 'notificação', 'prazo', '48 horas', 'vazamento'],
      answer: `**SLA de Notificação de Incidentes** é o prazo máximo para comunicação de incidentes de segurança envolvendo dados pessoais.

📜 **Base Legal**: Art. 48 da LGPD

**Prazos recomendados:**
• **48 horas** — Para comunicação ao Controlador ⭐ (best practice)
• **72 horas** — Prazo do GDPR europeu (referência internacional)
• **Prazo razoável** — Termo usado pela LGPD (a ANPD tem priorizado prazos objetivos)

**O plano de resposta deve incluir:**
1. Identificação e contenção do incidente
2. Avaliação de impacto e categorização
3. Comunicação ao controlador (dentro do SLA)
4. Comunicação à ANPD (quando aplicável)
5. Comunicação aos titulares afetados
6. Remediação e lições aprendidas`,
    },
    {
      patterns: ['lgpd', 'lei geral', 'proteção de dados', 'lei 13.709'],
      answer: `**LGPD (Lei Geral de Proteção de Dados)** — Lei 13.709/2018 — é a legislação brasileira que regulamenta o tratamento de dados pessoais.

**Princípios fundamentais** (Art. 6º):
• 🎯 **Finalidade** — Propósito legítimo e específico
• ✅ **Adequação** — Compatível com a finalidade
• 📏 **Necessidade** — Mínimo necessário
• 🔓 **Livre Acesso** — Consulta facilitada
• 📊 **Qualidade** — Dados exatos e atualizados
• 🔍 **Transparência** — Informações claras
• 🔒 **Segurança** — Medidas técnicas adequadas
• 🛡️ **Prevenção** — Evitar danos
• 🚫 **Não Discriminação** — Tratamento não abusivo
• ⚖️ **Responsabilização** — Demonstrar conformidade

**Sanções** (Art. 52): Multas de até **2% do faturamento** (limite R$50M por infração).`,
    },
    {
      patterns: ['criptografia', 'encryption', 'aes', 'tls'],
      answer: `**Criptografia** é uma medida técnica essencial exigida pelo Art. 46 da LGPD para proteção de dados pessoais.

**Dois tipos são recomendados:**

🔒 **Em trânsito (in transit)**:
• TLS 1.3 (mínimo TLS 1.2)
• HTTPS obrigatório
• Certificados SSL válidos

🔐 **Em repouso (at rest)**:
• AES-256 (padrão da indústria)
• Gestão de chaves com rotação periódica
• Backup criptografado

💡 **Dica**: Se sua empresa usa AWS/Azure/GCP, a maioria dos serviços gerenciados já oferece criptografia at-rest por padrão. Documente isso na sua política!`,
    },
    {
      patterns: ['rbac', 'controle de acesso', 'acesso baseado'],
      answer: `**RBAC (Role-Based Access Control)** é um modelo de controle de acesso onde permissões são atribuídas com base no **papel/função** do usuário, não individualmente.

**Como funciona:**
• Admin → Acesso total
• Gerente → Leitura + Edição
• Analista → Apenas leitura
• Visitante → Acesso público

**Por que é importante para LGPD?**
O Art. 46 exige "medidas de segurança aptas a proteger dados pessoais". RBAC é considerado controle **básico** em auditorias de segurança.

**Best practices:**
1. Princípio do **menor privilégio**
2. Revisão de acessos a cada **90 dias**
3. Logs de todas as alterações de permissão
4. Desativação imediata ao desligamento`,
    },
    {
      patterns: ['iso 27001', 'certificação', 'certificado', 'não tenho iso'],
      answer: `**Não ter ISO 27001 não impede a homologação!** 📋

A certificação ISO 27001 é um diferencial, mas não obrigatória pela LGPD. No campo de certificações, você pode enviar:

✅ **Alternativas aceitas:**
• Relatório de auditoria interna de segurança
• Certificação SOC 2 Type I ou II
• Relatório de pentest (teste de penetração)
• Política de Segurança da Informação formal
• Atestado de conformidade do seu DPO

💡 **Dica**: Se você ainda não tem nenhuma certificação, envie sua Política de Segurança da Informação como PDF. A IA avaliará os controles mencionados.`,
    },
    {
      patterns: ['score', 'pontuação', 'nota', 'baixo', 'como melhorar'],
      answer: `**Como funciona o Score de Risco:**

O DataSync calcula um score de **0 a 100** baseado em 4 categorias:

| Categoria | Peso |
|-----------|------|
| 📜 Adequação LGPD | 35% |
| 🔐 Protocolos de Segurança | 25% |
| ⏱️ SLA de Incidentes | 20% |
| 👤 DPO Nomeado | 20% |

**Classificação:**
• 🟢 **70-100** → Aprovado (homologação liberada)
• 🟡 **40-69** → Atenção (exige garantias adicionais)
• 🔴 **0-39** → Bloqueado (risco crítico)

**Se seu score for baixo:**
1. Verifique o Dossiê Analítico para gaps específicos
2. Acesse o **Plano de Remediação** gerado automaticamente
3. Execute as ações recomendadas por prioridade
4. Solicite **reavaliação** após as correções`,
    },
    {
      patterns: ['análise', 'ia', 'inteligência artificial', 'como funciona a análise'],
      answer: `**Como funciona a Varredura Sistêmica do DataSync:**

O Motor NLP v3.0 + IA Generativa analisa seus documentos em **3 camadas**:

🔍 **Camada 1 — Detecção de Keywords**
Busca por termos-chave em cada categoria (LGPD, SLA, Segurança, DPO).

🧠 **Camada 2 — Análise de Cláusulas**
Identifica cláusulas protetivas específicas e avalia a completude.

🤖 **Camada 3 — Análise Semântica Profunda (IA Generativa)**
Interpreta o contexto das cláusulas, identifica ambiguidades e compara com templates de referência.

**Resultado:**
• Score de Risco (0-100)
• Dossiê Analítico com findings
• Deep Insights da IA Generativa
• Plano de Remediação automático

⏱️ O processamento leva de 3-5 segundos.`,
    },
    {
      patterns: ['corrigir', 'depois do envio', 'atualizar documento', 'reenviar'],
      answer: `**Sim, você pode atualizar documentos!** ✅

Após a primeira avaliação, se o score não for satisfatório:

1. Acesse o **Plano de Remediação** na sidebar
2. Execute as ações recomendadas
3. Faça upload dos documentos atualizados
4. Solicite uma **reavaliação**

O sistema irá recalcular o score com base nos novos documentos.

⏰ **Prazos de reavaliação:**
• Score 🔴: Reavaliação em 3 meses
• Score 🟡: Reavaliação em 6 meses
• Score 🟢: Reavaliação em 12 meses`,
    },
    {
      patterns: ['cnpj', 'por que', 'informar cnpj'],
      answer: `O **CNPJ** é necessário para:

1. **Identificação** — Vincular a avaliação à sua empresa juridicamente
2. **Deduplicação** — Evitar avaliações duplicadas do mesmo fornecedor
3. **Rastreabilidade** — Conectar com o registro no Portal do Cliente
4. **Compliance** — A ANPD pode solicitar registros de due diligence

🔒 O CNPJ é armazenado de forma criptografada e usado exclusivamente para fins de TPRM.`,
    },
    {
      patterns: ['política do site', 'política de privacidade', 'serve', 'site'],
      answer: `**Depende.** A política de privacidade do site pode servir como base, mas para homologação TPRM ela precisa ser **mais abrangente**.

✅ **Aceita se contiver:**
• Bases legais para tratamento (Art. 7º LGPD)
• Direitos dos titulares (Art. 18)
• Medidas de segurança (Art. 46)
• Dados do DPO (Art. 41)
• Práticas de retenção e descarte

❌ **Insuficiente se for apenas:**
• Cookie Policy do site
• Terms of Service genérico
• Texto padrão sem personalização

💡 **Recomendação**: Exporte a política completa do site como PDF ou crie um documento corporativo dedicado.`,
    },
  ];

  // Find best matching response
  for (const entry of responses) {
    const matches = entry.patterns.filter(p => normalizedQ.includes(p));
    if (matches.length > 0) {
      return entry.answer;
    }
  }

  // Default response
  return `Obrigado pela pergunta! 🤖

Com base no contexto da sua homologação TPRM, posso ajudar com:

• **LGPD** — Bases legais, direitos dos titulares, sanções
• **Segurança** — Criptografia, controle de acesso, backup
• **DPO** — Nomeação, responsabilidades, canal de contato
• **Incidentes** — SLAs, plano de resposta, notificação ANPD
• **Score** — Como funciona, como melhorar, reavaliação

Tente perguntar de outra forma ou escolha uma das sugestões acima! 💡`;
}
