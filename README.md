# GitNotes — Documentação Oficial

Workspace colaborativo estilo **Notion** rodando **100% no GitHub** (sem servidor próprio):
- **Frontend estático** (React + Vite + Tailwind CSS em JavaScript) publicado no **GitHub Pages** via **GitHub Actions**.
- **Banco de dados** em um **repositório privado no GitHub** salvando páginas em Markdown (`.md`) e usuários da equipe em `_gitnotion/users.json` via **GitHub REST API**.

---

## 1. Como Subir no GitHub (Passo a Passo)

### Passo 1 — Crie 2 repositórios no GitHub
1. **Repositório do App** (ex: `git-notes`): pode ser **Público** (para usar GitHub Pages grátis). Crie **vazio** (sem README).
2. **Repositório das Notas** (ex: `minhas-notas`): crie como **PRIVADO** e marque **"Add a README file"** (isso cria a branch `main` automaticamente).

### Passo 2 — Suba o código do projeto para o repo do App
No terminal, dentro da pasta `git-notes`:

```bash
git init
git add .
git commit -m "feat: primeira versao do GitNotes"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/git-notes.git
git push -u origin main
```

### Passo 3 — Ative o GitHub Pages
1. No GitHub, abra o repositório `git-notes` → **Settings → Pages**.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Vá na aba **Actions** do repositório: o workflow `.github/workflows/deploy.yml` vai rodar e publicar o site em ~1 minuto no endereço:
   `https://SEU-USUARIO.github.io/git-notes/`

> Se o workflow não disparar na primeira vez, clique em **Actions → Deploy GitNotes to GitHub Pages → Run workflow**.

### Passo 4 — Gere o Fine-grained Personal Access Token (PAT)
1. No GitHub, vá em **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Em **Repository access**, escolha **Only select repositories** e selecione **apenas** o repositório privado `minhas-notas`.
3. Em **Repository permissions**, marque:
   - **Contents:** `Read and write`
   - **Metadata:** `Read-only` (marcado automaticamente)
4. Clique em **Generate token** e copie o token (`github_pat_...`).

### Passo 5 — Primeiro acesso & Cadastro da Equipe (5+ pessoas)
1. Abra `https://SEU-USUARIO.github.io/git-notes/`.
2. Preencha seu **Usuário GitHub**, o nome do **Repo Privado** (`minhas-notas`), a branch (`main`) e o **PAT**.
3. Como é o primeiro acesso, o app pedirá para criar a conta do **Administrador**.
4. Depois de entrar, clique em **Equipe** na barra lateral para:
   - Cadastrar os demais membros (5 ou mais pessoas, como `Membro` ou `Admin`).
   - Clicar em **Copiar Convite** (`GN1_...`) e enviar para os outros membros.
   - Os outros membros só precisam abrir o link do site, clicar em **Código de Convite**, colar o código e entrar com o usuário e senha deles.

---

## 2. Guia de Uso & Estilização

### Páginas, Pastas e Atalhos
- **Nova Página:** clique em **+ Nova Página** (ou no `+` ao passar o mouse sobre uma pasta). A página abre na hora — o título digitado no topo vira o nome do arquivo `.md`.
- **Nova Pasta:** clique no ícone de pasta na barra lateral, digite o nome (ex: `Projetos` ou `Projetos/Q2`) e pressione `Enter`.
- **Busca rápida:** `Ctrl + K` (ou `Cmd + K`).
- **Salvar agora:** `Ctrl + S` (também há *autosave* automático após ~2,5s sem digitar).
- **Modos de visualização:** `Editar` (tela única estilo Notion), `Leitura` (documento renderizado) e `Dividido` (fallback lado a lado).

### Capas, Ícones e Tags
- No topo de cada página, clique em **Adicionar capa** (8 gradientes, imagens curadas ou qualquer URL), **Trocar ícone** (emoji) ou **Adicionar tag**.
- Esses metadados ficam salvos de forma limpa no cabeçalho YAML (*frontmatter*) do arquivo `.md`.

### Blocos Especiais (Menu `/` ou Barra Superior)
Digite `/` em uma linha vazia no editor para abrir o menu rápido de blocos:

#### 1. Gráficos Interativos Ilimitados (Chart.js)
Clique em **+ Gráfico** no topo (ou `/`) para abrir o construtor visual com prévia em tempo real. Suporta `bar`, `line`, `area`, `doughnut`, `pie`, `radar` e `polarArea` — com download em PNG.

````markdown
```chart
{
  "type": "bar",
  "title": "Entregas por Mês",
  "labels": ["Jan", "Fev", "Mar"],
  "datasets": [
    { "label": "Concluídas", "data": [12, 19, 25], "color": "#6366f1" }
  ]
}
```
````

#### 2. Cards de KPI (Fundo Sólido + Transparência)
Passe o mouse sobre os cards para ajustar a transparência visualmente, ou informe `"opacity"` (`0` a `1` ou `0` a `100`) e `"color"` (`indigo`, `emerald`, `amber`, `rose`, `sky`, `neutral` ou `#hex`):

````markdown
```kpi
[
  { "label": "Documentos", "value": "24", "delta": "+18%", "color": "indigo", "opacity": 0.12 },
  { "label": "Equipe", "value": "5", "delta": "Ativa", "color": "emerald", "opacity": 0.12 }
]
```
````

#### 3. Diagramas Mermaid
````markdown
```mermaid
flowchart LR
    A["Ideia"] --> B["Documentação"] --> C["Entrega"]
```
````

#### 4. Callouts (Blocos de Destaque)
Suporta `NOTE`, `TIP`, `WARNING` e `IMPORTANT`:
```markdown
> [!TIP]
> **Dica:** Use callouts para destacar decisões ou alertas importantes.
```

#### 5. Checklists Interativos & Toggles
- Checklists (`- [ ] tarefa` / `- [x] feita`) podem ser marcados clicando diretamente até no modo **Leitura**.
- Toggles usam `<details><summary>Título</summary>Conteúdo</details>`.

---

## 3. Segurança, Conflitos e Modo Offline

- **Optimistic Locking (`409 Conflict`):** se duas pessoas editarem a mesma página ao mesmo tempo, o GitHub bloqueia sobrescrita silenciosa e o app exibe um alerta para você escolher entre **Recarregar versão remota** ou **Sobrescrever com minha versão**.
- **Senhas da equipe:** armazenadas com hash **SHA-256 + salt** em `_gitnotion/users.json` dentro do repositório privado.
- **Token PAT:** fica salvo apenas no `localStorage` do navegador (nunca no código-fonte).
- **Modo Local / Demo:** disponível na tela inicial (`admin` / `123456`) para testar tudo offline sem conectar ao GitHub.
- **Visual do Login:** botão no canto superior direito da tela de login alterna entre **Visual: Clássico** (Notion/Confluence) e **Visual: Vibrante** (fallback).

---

## 4. Estrutura do Projeto

```text
git-notes/
├── .github/workflows/deploy.yml   # Deploy automático no GitHub Pages
├── src/
│   ├── components/
│   │   ├── AuthGate.jsx           # Conexão GitHub, convite, login e visual clássico/vibrante
│   │   ├── Sidebar.jsx            # Árvore de pastas/páginas, favoritos e criação inline
│   │   ├── Editor.jsx             # Editor estilo Notion, capas, ícones e menu "/"
│   │   ├── MarkdownRenderer.jsx   # Renderização de Markdown, Callouts, KPIs, Charts e Mermaid
│   │   ├── ChartBlock.jsx         # Gráficos Chart.js responsivos + export PNG
│   │   ├── ChartBuilderModal.jsx  # Construtor visual de gráficos
│   │   ├── MermaidBlock.jsx       # Diagramas Mermaid com suporte Dark/Light
│   │   ├── CommandPalette.jsx     # Busca rápida Ctrl+K
│   │   ├── TeamModal.jsx          # Gestão de membros (5+ pessoas) e Código de Convite
│   │   └── SettingsModal.jsx      # Configurações do repositório e limpeza de token
│   ├── services/
│   │   ├── githubApi.js           # 4 endpoints GitHub REST API + Base64 UTF-8
│   │   ├── repoService.js         # Adaptador unificado (GitHub / Modo Local)
│   │   ├── authService.js         # Autenticação SHA-256 + gestão de _gitnotion/users.json
│   │   ├── storage.js             # Persistência localStorage + códigos de convite
│   │   └── demoData.js            # Páginas iniciais do modo demo
│   ├── utils/
│   │   ├── frontmatter.js         # Parser/serializer YAML + presets de capas e emojis
│   │   └── treeBuilder.js         # Construtor da árvore hierárquica de pastas
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── vite.config.js                 # base: './' (funciona em qualquer nome de repo)
└── package.json
```

## 5. Rodar em Desenvolvimento Local

```bash
npm install
npm run dev
```
