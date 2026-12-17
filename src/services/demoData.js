const F = '```';

export const DEMO_FILES = {
  'Bem-vindo ao GitNotes.md': `---
title: Bem-vindo ao GitNotes
icon: 🚀
cover: gradient:aurora
tags: guia, inicio, dashboard
author: Admin
updatedBy: Admin
updatedAt: 2026-12-17
---
> [!TIP]
> **Seu workspace estilo Notion 100% no GitHub!** Todas as páginas são arquivos \`.md\` limpos com capas, ícones, pastas, gráficos ilimitados, diagramas Mermaid e login para sua equipe.

## Visão Geral do Workspace

${F}kpi
[
  { "label": "Documentos Ativos", "value": "24", "delta": "+18% este mês", "color": "indigo" },
  { "label": "Membros na Equipe", "value": "5", "delta": "100% online", "color": "emerald" },
  { "label": "Entregas Concluídas", "value": "94%", "delta": "+6.2% vs Q3", "color": "amber" },
  { "label": "Gráficos Criados", "value": "∞", "delta": "Ilimitados", "color": "rose" }
]
${F}

## Gráficos Lindos & Ilimitados

Você pode adicionar quantos gráficos quiser na mesma página usando o botão **+ Gráfico** na barra superior ou digitando \`/\` no editor.

${F}chart
{
  "type": "bar",
  "title": "Produtividade & Entregas por Mês",
  "labels": ["Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  "datasets": [
    {
      "label": "Docs Publicados",
      "data": [14, 19, 25, 22, 31, 38],
      "color": "#6366f1"
    },
    {
      "label": "Tarefas Concluídas",
      "data": [20, 24, 30, 34, 42, 49],
      "color": "#10b981"
    }
  ]
}
${F}

## Checklist Interativo

Clique nas caixas abaixo — elas funcionam até no **Modo Leitura**!

- [x] Configurar workspace com pastas e capas personalizadas
- [x] Criar gráficos interativos com Chart.js e Mermaid
- [ ] Convidar os 5 membros da equipe em **Equipe**
- [ ] Conectar repositório privado do GitHub nas configurações

## Arquitetura do Fluxo (Mermaid)

${F}mermaid
flowchart LR
    A["✍️ Editor GitNotes"] --> B["⚡ Preview + Gráficos"]
    B --> C["🔐 GitHub REST API"]
    C --> D["📁 Repo Privado (.md)"]
${F}
`,

  'Projetos/Metricas e KPIs.md': `---
title: Métricas & Dashboards
icon: 📊
cover: gradient:ocean
tags: dados, kpis, graficos
author: Admin
updatedBy: Admin
updatedAt: 2026-12-17
---
> [!NOTE]
> Esta página demonstra vários tipos de gráficos na mesma documentação: **Área/Linha**, **Rosca (Doughnut)** e **Radar**.

## Crescimento de Usuários (Linha com Área)

${F}chart
{
  "type": "area",
  "title": "Usuários Ativos Semanais",
  "labels": ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"],
  "datasets": [
    {
      "label": "Usuários Ativos",
      "data": [120, 190, 260, 310, 440, 580],
      "color": "#0ea5e9"
    },
    {
      "label": "Novos Cadastros",
      "data": [45, 72, 98, 115, 165, 210],
      "color": "#ec4899"
    }
  ]
}
${F}

## Distribuição de Tempo por Área (Rosca)

${F}chart
{
  "type": "doughnut",
  "title": "Horas Investidas na Sprint",
  "labels": ["Produto & UX", "Engenharia", "Documentação", "QA & Testes", "Reuniões"],
  "datasets": [
    {
      "label": "Horas",
      "data": [28, 45, 15, 12, 8]
    }
  ]
}
${F}

## Maturidade Técnica (Radar)

${F}chart
{
  "type": "radar",
  "title": "Avaliação da Plataforma",
  "labels": ["Performance", "UX/Design", "Segurança", "Docs", "Automação", "Escalabilidade"],
  "datasets": [
    {
      "label": "Meta 2026",
      "data": [95, 95, 90, 90, 88, 92],
      "color": "#8b5cf6"
    },
    {
      "label": "Estado Atual",
      "data": [88, 92, 82, 85, 78, 84],
      "color": "#10b981"
    }
  ]
}
${F}
`,

  'Projetos/Roadmap 2026.md': `---
title: Roadmap do Produto 2026
icon: 🎯
cover: https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80
tags: planejamento, roadmap
author: Admin
updatedBy: Admin
updatedAt: 2026-12-17
---
> [!IMPORTANT]
> Nosso foco principal é manter toda a documentação da equipe centralizada, versionada e acessível de qualquer lugar.

## Cronograma Macro

| Trimestre | Iniciativa | Responsável | Status |
| :--- | :--- | :--- | :--- |
| **Q1** | Base de Conhecimento & Login Equipe | Ana & Carlos | ✅ Concluído |
| **Q2** | Dashboards & Relatórios Visuais | Marina | 🚀 Em andamento |
| **Q3** | Templates de Documentação Técnica | João | 📅 Planejado |
| **Q4** | Integrações & Automações | Equipe | 💡 Ideação |

## Fluxo de Entregas

${F}mermaid
sequenceDiagram
    participant E as Equipe (5 pessoas)
    participant GN as GitNotes
    participant GH as GitHub Privado
    E->>GN: Edita documentação + gráficos
    GN->>GH: Commit automático com nome do autor
    GH-->>E: Histórico versionado salvo com segurança
${F}

## Próximos Passos

- [x] Definir estrutura de pastas (\`Projetos/\`, \`Documentacao/\`, \`Equipe/\`)
- [ ] Revisar metas de Q2 com o time
- [ ] Adicionar banners personalizados em todas as páginas principais
`,

  'Documentacao/Guia de Estilizacao.md': `---
title: Guia de Estilização & Blocos
icon: 🎨
cover: gradient:cyber
tags: docs, markdown, dicas
author: Admin
updatedBy: Admin
updatedAt: 2026-12-17
---
## Blocos de Destaque (Callouts)

> [!NOTE]
> Use **NOTE** para informações complementares e contexto geral.

> [!TIP]
> Use **TIP** para dicas rápidas, atalhos e boas práticas.

> [!WARNING]
> Use **WARNING** para alertas importantes antes de executar uma ação.

> [!IMPORTANT]
> Use **IMPORTANT** para decisões arquiteturais ou requisitos críticos.

## Bloco de Código

${F}javascript
// Exemplo de função limpa em JavaScript
export function calcularProgresso(concluidas, total) {
  if (!total) return 0;
  return Math.round((concluidas / total) * 100);
}
${F}

## Blocos Expansíveis (Toggle)

<details>
<summary>Clique para expandir detalhes técnicos</summary>

Você pode usar blocos expansíveis para esconder FAQs, logs extensos ou detalhes secundários, exatamente como o **Toggle List** do Notion!

</details>

## Atalhos Úteis

- **\`Ctrl + K\`** — Busca rápida por qualquer página
- **\`Ctrl + S\`** — Salvar alterações imediatamente
- **\`/\`** no editor — Abre o menu rápido de blocos (títulos, callouts, gráficos, diagramas, KPIs)
`,

  'Equipe/Notas de Reuniao.md': `---
title: Notas de Reunião Semanal
icon: 🤝
cover: gradient:forest
tags: reuniao, equipe
author: Admin
updatedBy: Admin
updatedAt: 2026-12-17
---
## Pauta da Semana

- Alinhamento de prioridades entre os 5 membros
- Revisão dos indicadores no painel de métricas
- Organização dos documentos técnicos

## Ações Definidas

- [x] Criar repositório privado de notas no GitHub
- [ ] Compartilhar o **Código de Convite** com os demais membros
- [ ] Migrar anotações antigas para a pasta \`Documentacao/\`
`,
};
