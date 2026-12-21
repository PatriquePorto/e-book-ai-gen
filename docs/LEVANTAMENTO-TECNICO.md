# E-bookFlow — Levantamento Técnico

> Documento de estudo e apoio para entrevistas de desenvolvedor fullstack.
> Explica o que o projeto é, como foi construído, como cada fluxo funciona por dentro,
> por que as principais decisões foram tomadas — incluindo **MongoDB vs PostgreSQL** —
> e como defender o projeto em uma conversa técnica.

---

## Sumário

1. [Resumo executivo](#1-resumo-executivo)
2. [O problema e a proposta](#2-o-problema-e-a-proposta)
3. [Stack e versões](#3-stack-e-versões)
4. [Como o projeto foi criado](#4-como-o-projeto-foi-criado)
5. [Arquitetura em camadas](#5-arquitetura-em-camadas)
6. [Estrutura de pastas](#6-estrutura-de-pastas)
7. [Modelo de dados](#7-modelo-de-dados)
8. [Fluxos ponta a ponta](#8-fluxos-ponta-a-ponta)
9. [Pipeline de IA](#9-pipeline-de-ia)
10. [Sistema de temas](#10-sistema-de-temas)
11. [Frontend em detalhe](#11-frontend-em-detalhe)
12. [Backend em detalhe](#12-backend-em-detalhe)
13. [Testes e qualidade](#13-testes-e-qualidade)
14. [MongoDB vs PostgreSQL](#14-mongodb-vs-postgresql)
15. [Decisões e trade-offs](#15-decisões-e-trade-offs)
16. [Limitações e roadmap](#16-limitações-e-roadmap)
17. [Como explicar em entrevista](#17-como-explicar-em-entrevista)
18. [Glossário rápido](#18-glossário-rápido)
19. [Mapa de arquivos-chave](#19-mapa-de-arquivos-chave)
20. [Checklist de demonstração](#20-checklist-de-demonstração)

---

## 1. Resumo executivo

**E-bookFlow** é uma aplicação fullstack que transforma um briefing em texto livre em um
e-book completo: títulos, sumário, introdução, capítulos, conclusão, capa e diagramação —
tudo gerado por IA e entregue como um documento HTML autônomo, pronto para ler, revisar no
editor, baixar em HTML/EPUB ou exportar em PDF pela impressão do navegador.

O diferencial não é "chamar uma API de IA". É fazer isso de forma **confiável, segura e
apresentável**:

- pipeline editorial em etapas, com validação estrutural entre elas;
- fallback em cascata entre modelos e provedores;
- cooldown para cotas diárias esgotadas;
- cancelamento de ponta a ponta;
- isolamento de dados por usuário;
- limites de uso;
- preview e leitura de HTML gerado após sanitização para uma allowlist editorial (com iframe sandbox no diálogo legado);
- UI com estados de loading, vazio, erro e sucesso em todos os fluxos.

### Números para citar

| Métrica | Valor |
|---|---|
| Testes automatizados | **188** (123 backend + 65 frontend) |
| Telas autenticadas | **8** (Dashboard, Criador, Biblioteca, Templates, Leitor, Editor, Exportação, Configurações) |
| Identidade visual | **Soft Indigo & Sage** |
| Modelos de tema | **8** + 4 aliases legados |
| Estilos de escrita | 4 |
| Idiomas | 4 (pt-BR, en, es, fr) |
| Capítulos por e-book | 5, 8, 10 ou 12 na UI; API aceita 1–20 |
| Chamadas de IA por e-book | **N + 3** (outline + introdução + N capítulos + conclusão) |
| Limite de geração | 5 por 15 min por usuário (configurável) |
| Timeout por chamada de IA | 180 s (configurável) |
| Tokens por capítulo | até 12.000 |
| Provedores | OpenRouter (principal) + Gemini (fallback) |
| JWT | HS256, expiração padrão de 7 dias |

### Em uma frase

> React 19 + Node.js/Express + MongoDB + IA generativa, com engenharia suficiente para
> continuar funcionando quando o provedor de IA falha.

---

## 2. O problema e a proposta

Criar um e-book envolve três trabalhos diferentes:

1. **Estruturar** a narrativa (sumário, progressão, coerência).
2. **Escrever** milhares de palavras sem repetição e sem perder o fio.
3. **Diagramar** o resultado com capa, tipografia e hierarquia visual.

O E-bookFlow automatiza o pipeline inteiro em uma única experiência. O usuário controla o
briefing, o tom, o tema, o idioma e o número de capítulos; a aplicação cuida do resto.

### Público e caso de uso

- criadores de conteúdo que querem material de apoio;
- freelancers e pequenos negócios que precisam de guias;
- estudantes e professores que querem material didático;
- qualquer pessoa que tenha uma ideia e queira um artefato editorial apresentável.

---

## 3. Stack e versões

### Frontend

| Tecnologia | Versão | Papel |
|---|---:|---|
| React | 19.3.1 | SPA com componentes funcionais |
| Vite | 8.4.0 | Dev server, HMR e build |
| React Router | 7.18.7 | Rotas públicas/privadas e layout aninhado |
| Tailwind CSS | 3.4.19 | Design tokens, responsividade e estados |
| GSAP + ScrollTrigger | 3.15.1 | Animações de entrada e scroll na landing |
| Framer Motion | 14.14.0 | Transições, presença e `prefers-reduced-motion` |
| Lucide React | 1.84.0 | Ícones |
| Sonner | 2.0.8 | Toasts de sucesso/erro/loading |
| JavaScript + TypeScript | — | Produto em JSX; landing tipada com `strict` |
| Oxlint + `tsc --noEmit` | — | Lint e checagem estática |

### Backend

| Tecnologia | Versão | Papel |
|---|---:|---|
| Node.js | 20+ | Runtime com `fetch`, `AbortController` e `node:test` |
| Express | 4.16.1 | API REST e middlewares |
| MongoDB + Mongoose | 9.13.1 | Persistência de usuários e e-books |
| JWT | 9.0.3 | Autenticação stateless HS256 |
| bcryptjs | 3.0.3 | Hash de senha com salt |
| dotenv | 18.0.10 | Configuração por ambiente |
| CORS / Morgan / cookie-parser | — | Base operacional |
| `node:test` | nativo | Testes sem framework extra |

### IA

- **OpenRouter** como provedor principal, via endpoint compatível com OpenAI.
- **Google Gemini** como fallback entre provedores, também via camada compatível com OpenAI.
- Modelo principal: `nvidia/nemotron-3.5-super-vl:free` (gratuito, com raciocínio, para capítulos longos).
- Fallbacks: `nvidia/nemotron-3.5-lightning:free` → `gemini-3.8-flash` →
  `gemini-3.5-flash-lite`.

---

## 4. Como o projeto foi criado

O projeto não nasceu pronto: ele evoluiu em camadas. Entender essa linha do tempo ajuda a
explicar **por que** o código está organizado assim.

### Origem

- **Backend**: partiu do scaffold do `express-generator` — daí a presença de `bin/www`,
  `views/*.ejs`, `routes/users.js` e `public/`.
- **Frontend**: aplicação Vite + React, inicialmente com páginas de autenticação e uma
  área logada simples.
- **Banco**: MongoDB Atlas (`mongodb+srv://…`) exclusivamente, via `DBURI` + `DB_NAME`.
  `config/db.js` só aceita Atlas (`*.mongodb.net`) com credenciais, exige TLS/`retryWrites`/
  `w=majority`, rejeita flags TLS inseguras e URIs locais `mongodb://`, faz `ping` no boot e
  redige a URI em erros.

### Linha do tempo (commits reais)

| Fase | Commit | O que foi construído |
|---|---|---|
| 1 | `a023e67` | Configuração inicial de frontend e backend |
| 2 | `7956621` | Variáveis de ambiente, conexão com MongoDB e autenticação |
| 3 | `ef3e003` | CRUD de e-books, autenticação, rate limit e biblioteca |
| 4 | `98802ec` | Suporte ao Gemini como provedor alternativo |
| 5 | `453062f` | Tratamento de erros de IA, retries e fallback entre modelos |
| 6 | `10b6c2a` | README de portfólio, banner e capturas reais |
| 7 | `18062d7` | Configuração de provedores e refinamento da documentação |
| 8 | `f510bad` | 8 temas editoriais da landing + geração de conteúdo mais robusta |

### O que cada fase resolveu

1. **Base fullstack** — Express no backend, React no frontend, CORS e variáveis de ambiente.
2. **Persistência e identidade** — MongoDB, schema de usuário, bcrypt, JWT.
3. **Produto** — geração de e-book, persistência por usuário, biblioteca, rate limit.
4. **Resiliência de provedor** — o Gemini entrou como segunda opção quando o OpenRouter
   falhava ou estourava cota.
5. **Resiliência de modelo** — fallback dentro do mesmo provedor, cooldown de cota diária,
   detecção de resposta truncada/vazia e erros tipados.
6. **Apresentação** — documentação, screenshots, banner e narrativa de portfólio.
7. **Consistência visual** — os 8 templates da landing passaram a ser os 8 temas do gerador,
   com paletas compartilhadas e aliases para e-books antigos.

### Estado atual

- A rota `/` abre a **landing page**; `/landing` redireciona para `/`.
- Rotas privadas: `/dashboard`, `/generate`, `/ebooks`, `/ebooks/:id`, `/ebooks/:id/editor`,
  `/ebooks/:id/export`, `/templates` e `/settings` (aliases `/create` → `/generate`,
  `/library` → `/ebooks`).
- 8 temas no seletor; 4 IDs antigos continuam renderizando por compatibilidade.
- Identidade **Soft Indigo & Sage** aplicada à landing, autenticação, shell e todas as telas
  do produto, com tokens centralizados em `frontend/tailwind.config.js` e `src/index.css`.
- 188 testes passando; lint, typecheck e build limpos.

---

## 5. Arquitetura em camadas

```mermaid
flowchart LR
  subgraph Browser["Frontend React 19"]
    UI["Landing + área logada"]
    Router["React Router 7"]
    Client["ebookApi · libraryStore · session"]
    UI --> Router --> Client
  end

  subgraph Server["Backend Express 4"]
    API["API REST"]
    Auth["JWT + bcrypt"]
    Limit["Rate limit por usuário"]
    Gen["ebookGenerator"]
    Provider["aiProvider + ai transport"]
    Repo["ebookRepository"]
    API --> Auth --> Limit
    Limit --> Gen --> Provider
    API --> Repo
  end

  Client -->|"HTTP · Bearer token"| API
  Provider --> OR["OpenRouter"]
  Provider -.->|"fallback"| GM["Gemini"]
  Repo --> DB[("MongoDB")]
  Auth --> DB
```

### Backend

O backend segue uma separação simples e explícita:

| Camada | Arquivo(s) | Responsabilidade |
|---|---|---|
| Bootstrap | `bin/www`, `app.js` | Subir HTTP, conectar ao banco, montar middlewares e rotas |
| Configuração de IA | `config/aiProvider.js` | Resolver provedor, modelo, chave, timeouts e fallbacks a partir do ambiente |
| Transporte de IA | `config/ai.js` | Fazer a chamada, mapear erros, retries, fallback e cooldown |
| Serviço de geração | `services/ebookGenerator.js` | Orquestrar outline → introdução → capítulos → conclusão |
| Prompts | `services/ebookPrompts.js` | Templates de prompt por etapa |
| Formatação | `services/ebookFormat.js` | Parse do outline, sanitização do HTML, temas e documento final |
| Rotas | `routes/index.js`, `routes/ebooks.js` | Contratos HTTP, validação de entrada e respostas |
| Middlewares | `middleware/auth.js`, `middleware/rateLimit.js` | Autenticação e limite de uso |
| Repositório | `repositories/ebookRepository.js` | Queries sempre escopadas por usuário |
| Modelos | `models/userModel.js`, `models/ebookModel.js` | Schemas e índices do Mongoose |

**Por que essa separação importa:** as regras de negócio ficam testáveis sem subir servidor.
Os middlewares e o router recebem dependências por parâmetro (`createAuthMiddleware`,
`createRateLimiter`, `createEbooksRouter`), e o gerador recebe a função de envio
(`sendPrompt`). Isso permite simular falhas de IA, cota esgotada e timeout em testes
determinísticos.

### Frontend

| Camada | Pasta | Responsabilidade |
|---|---|---|
| Rotas | `src/App.jsx` | Landing pública, auth, área privada com layout |
| Páginas | `src/pages` | Dashboard, geração, biblioteca, login, cadastro, 404 |
| Componentes | `src/components` | App shell, auth, e-book, landing, UI |
| Dados | `src/data` | Estilos, temas, idiomas, capítulos, templates, preços, FAQ |
| Hooks | `src/hooks` | Formulários, título do documento, media queries |
| Libs | `src/lib` | API de geração, biblioteca, sessão, validação, download |
| Design | `tailwind.config.js`, `src/index.css` | Tokens, fontes, sombras, animações |

Não há Redux, Zustand ou React Query. O estado é local por página (`useState`/`useEffect`) e
a sessão vive em `localStorage`. Para o tamanho atual do produto, isso reduz complexidade;
se o app crescer, o próximo passo natural é React Query para cache/invalidação e um contexto
de sessão.

---

## 6. Estrutura de pastas

```text
e-book-gen/
├── backend/
│   ├── bin/www                  # bootstrap HTTP
│   ├── app.js                   # middlewares e montagem das rotas
│   ├── config/
│   │   ├── ai.js                # transporte, retries, fallback, cooldown
│   │   ├── aiProvider.js        # presets e resolução de ambiente
│   │   └── db.js                # conexão MongoDB
│   ├── middleware/
│   │   ├── auth.js              # JWT HS256
│   │   └── rateLimit.js         # janela deslizante em memória
│   ├── models/                  # User e Ebook
│   ├── repositories/            # queries escopadas por usuário
│   ├── routes/                  # auth, geração e CRUD
│   ├── services/
│   │   ├── ebookGenerator.js    # orquestração do pipeline
│   │   ├── ebookPrompts.js      # prompts por etapa
│   │   └── ebookFormat.js       # parse, sanitização, temas, HTML
│   ├── scripts/
│   │   ├── checkAi.js           # diagnóstico real do provedor
│   │   └── initDb.js            # coleções e índices
│   └── views/                   # EJS residual do scaffold
├── frontend/
│   └── src/
│       ├── components/          # app, auth, ebook, landing, ui
│       ├── data/                # estilos, temas, idiomas, templates
│       ├── hooks/               # forms, títulos, media queries
│       ├── lib/                 # API, sessão, biblioteca, download
│       ├── pages/               # Landing, Login, Dashboard, Generate…
│       └── index.css            # tokens e camadas Tailwind
├── docs/
│   ├── banner.svg
│   ├── screenshots/             # landing, dashboard, gerador, login e mobile
│   └── LEVANTAMENTO-TECNICO.md  # este arquivo
└── README.md                    # documentação de portfólio (inglês)
```

---

## 7. Modelo de dados

### User

```text
User
├── name       string, 2+
├── email      string, único, lowercase
├── password   string, hash bcrypt, select:false
└── timestamps
```

- `password` tem `select: false`: só é carregado quando o login pede explicitamente
  (`select('+password')`).
- `toJSON` remove a senha mesmo que o documento seja serializado por engano.
- O índice único de `email` é criado pelo Mongoose.

### Ebook

```text
Ebook
├── user         ObjectId → User (obrigatório)
├── title        string, até 200
├── prompt       string, até 2.000
├── html         string, documento completo
├── status       "ready"
├── settings     { style, theme, language, chapters }
├── generatedAt  date
├── timestamps
└── índice       { user: 1, createdAt: -1 }
```

### Decisões de modelagem

1. **`settings` embutido, `user` referenciado.**
   `settings` é 1:1 com o e-book e sempre lido junto — embed. `user` existe
   independentemente e é compartilhado — reference.
2. **Capítulos não são documentos separados.**
   O pipeline gera os capítulos, mas persiste o **HTML final**. Isso mantém o documento
   pequeno em quantidade de campos e garante fidelidade absoluta entre preview, download e
   impressão. O custo é não conseguir editar um capítulo isolado nem indexar o texto por
   seção; para um editor por capítulo, o modelo viraria um array de capítulos ou uma
   coleção separada.
3. **Índice composto `{ user, createdAt }`.**
   Cobre a query mais frequente: listar os e-books do usuário em ordem decrescente de
   criação.
4. **Limite de 2 MB de HTML na rota.**
   Fica abaixo do limite de 16 MB por documento do MongoDB e evita documentos gigantes.

### Shape devolvido pela API

A lista (`GET /ebooks`) devolve metadados **sem o HTML**, para não trafegar documentos
inteiros à toa. O detalhe (`GET /ebooks/:id`) devolve o HTML completo. O frontend usa essa
separação para carregar a prévia sob demanda.

---

## 8. Fluxos ponta a ponta

### 8.1 Cadastro

```mermaid
sequenceDiagram
  participant U as Usuário
  participant F as React
  participant A as Express
  participant D as MongoDB

  U->>F: nome, e-mail, senha
  F->>F: validação local
  F->>A: POST /signUp
  A->>D: procura e-mail
  alt e-mail já existe
    A-->>F: 409 { success:false, msg }
  else novo
    A->>A: bcrypt.hash(senha)
    A->>D: cria User
    A-->>F: 201 { token, user }
    F->>U: tela "Conta criada" e link para login
  end
```

Detalhe de produto: o cadastro **não autentica automaticamente**. A UI mostra sucesso e
leva o usuário ao login. É uma escolha simples e explícita, que também evita sessões
criadas por engano.

### 8.2 Login, sessão e rota protegida

```mermaid
sequenceDiagram
  participant U as Usuário
  participant F as React
  participant A as Express
  participant D as MongoDB

  U->>F: e-mail + senha
  F->>A: POST /login
  A->>D: findOne(email).select('+password')
  A->>A: bcrypt.compare
  alt inválido
    A-->>F: { success:false }
    F->>U: toast de erro
  else válido
    A-->>F: { token JWT, user }
    F->>F: localStorage: token + user
    F->>U: navigate(from || /dashboard)
  end
```

- No login, o JWT carrega `id`, `name` e `email` e expira em 7 dias por padrão. No cadastro,
  o token devolvido carrega apenas `id` (a UI atual não o utiliza; ela leva o usuário ao
  login).
- O backend verifica a assinatura com `jsonwebtoken.verify` e algoritmos explícitos
  (`HS256`); o payload precisa ter `id`.
- O frontend também decodifica o token para checar `exp`, mas isso é **UX**, não segurança:
  quem valida de verdade é o servidor.
- `RequireAuth` guarda a rota de origem em `state.from`; após o login, o usuário volta para
  onde tentou entrar.
- `clearSession()` remove token e usuário no logout.

### 8.3 Geração de e-book

```mermaid
sequenceDiagram
  participant U as Usuário
  participant F as React
  participant A as Express
  participant G as ebookGenerator
  participant P as Provedor de IA
  participant D as MongoDB

  U->>F: briefing + estilo + tema + idioma + capítulos
  F->>F: valida mínimo de 40 caracteres
  F->>A: POST /generateEbook (Bearer)
  A->>A: JWT + rate limit por usuário
  A->>G: generateEbookDocument(input)
  G->>P: prompt de outline (JSON)
  P-->>G: título, subtítulo, tagline, capítulos
  G->>G: parseOutline + valida contagem
  G->>P: introdução (HTML)
  loop cada capítulo
    G->>P: capítulo N (HTML)
  end
  G->>P: conclusão (HTML)
  G->>G: sanitiza fragmentos + renderiza documento
  G-->>A: { html, title, meta }
  A-->>F: { success, response, title, meta }
  F->>A: POST /ebooks (persistência)
  A->>D: create({ user, title, prompt, html, settings })
  A-->>F: e-book salvo
  F->>U: navega para /ebooks e abre a prévia
```

**Ponto arquitetural importante:** gerar e salvar são **duas requisições separadas**.
Isso mantém a geração independente da persistência e permite um fallback de produto: se a
geração der certo mas o salvamento falhar, o frontend oferece o download do HTML para o
usuário não perder o conteúdo.

### 8.4 Biblioteca e dashboard

- `GET /ebooks` lista apenas metadados do usuário autenticado.
- O dashboard mostra indicadores (projetos, capítulos planejados, último projeto), atalho
  de geração, projetos recentes e modelos em destaque.
- A biblioteca mostra cards com capa, status, data e ações; busca por título/tema e filtros
  Todos/Prontos/Rascunhos usam `useDeferredValue`.
- `GET /ebooks/:id` carrega o HTML completo e o leitor (`EbookReader`) faz o parse em
  capítulos sanitizados, com sumário fixo, capítulo ativo via `IntersectionObserver` e
  tamanho de fonte persistido (`sm`, `md`, `lg`).
- `DELETE /ebooks/:id` remove o documento; a UI faz **delete otimista** e restaura a lista
  se a API falhar.

### 8.5 Leitura, editor e exportação

- O documento gerado passa por `sanitizeChapterHtml` (allowlist editorial: parágrafos,
  títulos, listas, citações, tabelas, links `http(s)`/`mailto`/`#`, imagens `http(s)` ou
  data URI de imagem). Scripts, iframes, formulários, handlers e estilos inline são removidos.
- A visualização usa `EbookReader`, que aplica a paleta do tema via CSS variables
  (`--reader-*`) e tipografia Literata (`.reader-prose`). O diálogo legado
  `EbookPreviewDialog` mantém `<iframe sandbox>` e `opener = null` ao abrir nova aba.
- O editor (`EbookEditor`) lista as seções, permite editar título do e-book, título da seção
  e corpo em `contentEditable` com toolbar leve, prévia ao vivo e salvamento via
  `PATCH /ebooks/:id` (atalho `Ctrl/Cmd+S`, aviso `beforeunload` e estados de salvamento).
- A exportação (`EbookExport`) oferece três formatos gerados no cliente:
  - **PDF** — impressão do HTML original via iframe oculto (`printHtmlDocument`);
  - **EPUB 3** — montado por `epub.js` com `container.xml`, `content.opf`, `nav.xhtml`,
    capa textual e um XHTML por capítulo, empacotado por um escritor ZIP armazenado próprio
    (`zip.js`), sem dependência externa;
  - **HTML** — download do documento autônomo com nome slugificado.

### 8.6 Cancelamento

1. O usuário clica em "Cancelar" ou fecha a aba.
2. O `AbortController` do frontend aborta o `fetch`.
3. O Express detecta `res.on('close')` e aborta o `AbortController` do servidor.
4. O sinal chega até o `fetch` do provedor de IA.
5. A rota responde `499 ABORTED` se ainda houver conexão; o frontend trata como
   cancelamento e preserva o briefing.

Isso evita gerações órfãs consumindo cota e mantém o custo sob controle.

---

## 9. Pipeline de IA

### 9.1 Etapas

```mermaid
flowchart LR
  B["Briefing"] --> O["Outline JSON"]
  O --> I["Introdução"]
  I --> C["Capítulo 1…N"]
  C --> F["Conclusão"]
  F --> H["HTML final"]
```

| Etapa | Prompt | Tokens máx. | Temperatura | Validação |
|---|---|---:|---:|---|
| Outline | JSON com título, subtítulo, tagline e N capítulos | 4.000 | 0,6 | JSON válido, título presente, contagem exata |
| Introdução | 5–7 parágrafos, ~500–750 palavras, HTML | 4.000 | 0,75 | HTML utilizável |
| Capítulo | 3–5 seções `<h2>`, exemplos, lista de pontos-chave | 12.000 | 0,75 | HTML utilizável |
| Conclusão | 4–6 parágrafos, ~450–650 palavras, HTML | 4.000 | 0,75 | HTML utilizável |

- O alvo de palavras por capítulo é `clamp(round(14000 / N), 900, 2200)`, com mínimo de 80%
  do alvo no prompt.
- Cada capítulo recebe o **outline completo** e o resumo da sua seção, o que preserva
  coerência e evita repetição.
- O outline é tentado até 2 vezes; cada seção também. A segunda tentativa inclui uma
  correção explícita ("retorne apenas o fragmento HTML…").
- Os prompts proíbem estatísticas, estudos, citações e referências inventadas.

### 9.2 Por que a geração é sequencial

Chamar todos os capítulos em paralelo seria mais rápido, mas:

- quebraria a progressão narrativa (cada capítulo precisa saber o que veio antes);
- aumentaria o risco de repetição e contradição;
- estouraria com mais facilidade o limite de requisições por minuto dos modelos gratuitos;
- tornaria o cancelamento e o tratamento de erro mais complexos.

O custo é latência; o benefício é qualidade editorial. Em um produto pago, a próxima
evolução seria uma fila de jobs com progresso real via SSE/WebSocket.

### 9.3 Parse e sanitização do HTML

`parseOutline`:

- remove code fences;
- aceita JSON com vírgulas sobrando;
- aceita objeto aninhado em `ebook`;
- normaliza capítulos como string ou objeto;
- exige a quantidade exata de capítulos e lança erro tipado `OUTLINE_CHAPTER_COUNT`.

`extractHtmlFragment`:

- extrai o `<body>` se vier um documento completo;
- remove `script`, `style`, `iframe`, `form`, `svg` e outras tags perigosas;
- remove eventos inline (`onclick` etc.);
- remove `style`, `class`, `id` e URLs `javascript:`/`data:text/html`;
- mantém apenas imagens `http(s)`;
- converte `<h1>` em `<h2>` (o `<h1>` é reservado ao título do e-book);
- transforma texto puro em parágrafos.

`renderEbookDocument`:

- aplica a paleta e as fontes do tema via CSS variables;
- monta capa, sumário com âncoras, introdução, capítulos e conclusão;
- escapa metadados com `escapeHtml`;
- inclui CSS responsivo e CSS de impressão A4;
- localiza rótulos (`Sumário`, `Contents`, `Índice`, `Sommaire` etc.).

> **Honestidade técnica:** a sanitização é baseada em blocklist + regex, não em um parser
> HTML completo. A segunda camada de defesa é o iframe com `sandbox`. Para produção de
> alto risco, o próximo passo seria uma biblioteca dedicada (ex.: sanitize-html/DOMPurify
> no servidor) ou renderização em domínio isolado.

### 9.4 Fallback entre modelos e provedores

Ordem de alvos:

| Nível | Provedor | Modelo | Papel |
|---:|---|---|---|
| 1 | OpenRouter | `nvidia/nemotron-3.5-super-vl:free` | principal |
| 2 | OpenRouter | `nvidia/nemotron-3.5-lightning:free` | mesmo provedor |
| 3 | Gemini | `gemini-3.8-flash` | troca de provedor |
| 4 | Gemini | `gemini-3.5-flash-lite` | cota maior |

Regras implementadas em `config/ai.js`:

- **Retry por modelo** com backoff exponencial (500 ms × 2^tentativa, teto de 8 s) ou
  `Retry-After`, limitado a `AI_MAX_RETRIES` (2 → até 3 tentativas).
- **Cooldown em memória** por `provedor|baseUrl|modelo`. Cota diária esgotada → cooldown
  (1 hora por padrão, ou o `retryAfter` informado pelo provedor), evitando pagar o 429 lento
  em toda requisição.
- **Fallback same-provider** apenas para códigos recuperáveis
  (`AI_MODEL_UNAVAILABLE`, `AI_RATE_LIMITED`, `AI_CREDITS_EXHAUSTED`, `AI_TIMEOUT`,
  `AI_EMPTY`, `AI_INCOMPLETE`, `AI_BAD_REQUEST`).
- **Fallback cross-provider** pode recuperar de qualquer coisa, inclusive chave inválida e
  erro de transporte — outro provedor tem outra infraestrutura.
- **502 não cai para outro modelo do mesmo provedor**, porque seria a mesma parede; mas
  pode cair para outro provedor.
- **Cancelamento** nunca é tratado como erro recuperável.
- **Detecção de truncamento** (`finish_reason: "length"`) e de resposta vazia.

### 9.5 Configuração e precedência

`config/aiProvider.js` é puro e testável. A precedência é:

1. overrides explícitos (usados em testes);
2. variáveis genéricas `AI_*`;
3. variáveis específicas do provedor (`OPEN_ROUTER_*` ou `GEMINI_*`);
4. presets internos.

O fallback entre provedores usa um ambiente isolado: variáveis `AI_*` não vazam para o
Gemini, então um modelo do OpenRouter nunca vira modelo do Gemini por acidente.

### 9.6 Limites de free tier

| Provedor | Limite observado |
|---|---|
| OpenRouter (`:free`) | 20 req/min · 50 req/dia para contas com menos de US$ 10 |
| Gemini 3.8 Flash | 20 req/dia |
| Gemini 3.5 Flash-Lite | cota maior, última camada |

Como um e-book consome `N + 3` chamadas, o fallback entre provedores é o que mantém o
produto utilizável em contas gratuitas.

### 9.7 Erros e tradução para o usuário

| Código | HTTP | Significado | Mensagem na UI |
|---|---:|---|---|
| `AUTH_REQUIRED` / `AUTH_INVALID` | 401 | token ausente/inválido | sessão expirada |
| `INVALID_INPUT` | 400 | campos faltando/fora do limite | preencha os campos |
| `RATE_LIMITED` | 429 | limite por usuário | tente em alguns minutos |
| `AI_MODEL_UNAVAILABLE` | 404 | modelo indisponível | nenhum modelo disponível |
| `AI_RATE_LIMITED` | 429 | cota do provedor | tente mais tarde |
| `AI_CREDITS_EXHAUSTED` | 402 | créditos/cota esgotados | cota acabou |
| `AI_AUTH_FAILED` | 401/403 | chave inválida | chave inválida |
| `AI_TIMEOUT` | 504 | timeout | demorou demais |
| `AI_INCOMPLETE` / `AI_EMPTY` | 502 | resposta truncada/vazia | resposta vazia |
| `AI_EMPTY_SECTION` | 502 | seção não gerou HTML utilizável | tente novamente |
| `AI_PROVIDER_ERROR` | 502 | falha de transporte/5xx | provedor indisponível |
| `AI_NOT_CONFIGURED` | 500 | chave ausente | IA não configurada |
| `ABORTED` | 499 | cancelado | geração cancelada |

O frontend mantém um mapa de código → mensagem em português, então o usuário nunca vê
stack trace nem detalhe cru do provedor.

---

## 10. Sistema de temas

O seletor do gerador tem exatamente os **8 modelos da landing**:

| ID | Nome | Papel visual | Variante de capa |
|---|---|---|---|
| `atlas` | Editorial | serifas, papel quente | editorial |
| `mono` | Minimalista | monocromático, grade silenciosa | minimal |
| `prisma` | Moderno | blocos de cor, tipografia precisa | grid |
| `noir` | Luxuoso | preto profundo + dourado | luxe (fallback) |
| `vetor` | Negócios | clareza executiva, azul | business |
| `fauve` | Criativo | cor expressiva | rings |
| `catedra` | Acadêmico | autoridade editorial | academic |
| `folha` | Revista | ritmo de magazine | magazine |

### Fonte única de paletas

`frontend/src/data/themePalettes.js` guarda background, surface, ink, muted e accent dos 8
temas. Tanto a landing (`templates.ts`) quanto o gerador (`generationOptions.js`) importam
esse arquivo. Assim, marketing e produto não divergem.

O backend tem sua própria definição em `services/ebookFormat.js` (processo separado), com
paleta, tipografia, cores de capa, página e linha. Essa duplicação entre frontend/backend é
inevitável sem um pacote compartilhado; hoje é mantida manualmente e coberta por testes de
tema. Uma melhoria seria um contrato automatizado comparando as duas fontes.

### Compatibilidade com e-books antigos

Os 4 temas anteriores (`minimal`, `modern`, `elegant`, `creative`) continuam existindo
como **aliases legados**:

- no frontend, `findTheme` procura primeiro nos 8 temas e depois nos legados;
- no backend, `resolveTheme` reconhece os IDs antigos e também palavras-chave no prompt;
- a capa e a paleta originais são preservadas.

Isso evita migração de dados e mantém e-books já salvos visualmente idênticos.

### Como o tema chega ao documento

1. A UI envia `theme` (prompt em inglês) e `themeId` (id curto).
2. O backend resolve o tema por ID; se não achar, procura keywords no prompt; o fallback
   final é `modern` (compatibilidade).
3. `renderEbookDocument` injeta as CSS variables e monta capa/sumário/conteúdo.
4. A biblioteca usa o mesmo `themeId` para desenhar a capa do card e da prévia.

---

## 11. Frontend em detalhe

### Rotas

```text
/                      → Landing (lazy)
/landing               → redirect para /
/login                 → Login
/signup                → SignUp
/dashboard             → protegida + AppLayout
/generate              → protegida + AppLayout (alias: /create)
/ebooks                → protegida + AppLayout (alias: /library)
/ebooks/:id            → protegida + AppLayout (leitor)
/ebooks/:id/editor     → protegida + AppLayout (editor de capítulos)
/ebooks/:id/export     → protegida + AppLayout (PDF/EPUB/HTML)
/templates             → protegida + AppLayout (galeria de templates)
/settings              → protegida + AppLayout (perfil, senha, preferências)
*                      → NoPage
```

- A landing é carregada com `React.lazy` para não pesar o bundle da área logada.
- `RequireAuth` é um layout route: se não houver sessão válida, redireciona para `/login`
  guardando a origem.
- `AppLayout` tem sidebar fixa no desktop e drawer animado no mobile, com foco preso,
  fechamento por Escape e restauração de foco.

### Estado e data fetching

- `useForm` controla valores, erros e blur.
- `useAuthSubmit` evita duplo submit e foca o primeiro campo inválido.
- `libraryStore` encapsula listar, buscar, salvar, atualizar (`PATCH`) e excluir, sempre com
  Bearer token.
- `ebookDocument` faz parse/sanitização/serialização do documento em capítulos editáveis.
- `epub` + `zip` montam o EPUB 3 no cliente; `download` cuida de HTML download e PDF.
- `preferences` persiste tema, tom, idioma, capítulos e tamanho de fonte do leitor em
  `localStorage` (`ebookflow:preferences`); o criador salva preferências ao concluir.
- `userApi` encapsula `PATCH /users/me`, `PATCH /users/me/password` e `DELETE /users/me`
  com tradução PT-BR dos códigos de erro; `updateSessionUser` emite
  `ebookflow:user-updated` para o shell refletir mudanças de nome. Ao excluir a conta, o
  cliente limpa sessão (`token`/`user`), preferências locais e volta para a landing.
- `libraryStore` e `ebookApi` centralizam o acesso à API; páginas controlam `loading`,
  `error`, `empty` e `ready`.

### Design system

A identidade **Soft Indigo & Sage** unifica landing e aplicação, com tokens centralizados:

| Token | Valor | Uso |
|---|---|---|
| `primary` | `#5266B8` (light `#E9EDFF`) | Ações principais, foco, destaques |
| `sage` | `#DDEDE5` | Sucesso e acentos editoriais |
| `lavender` | `#EDE8FA` | Superfícies de apoio e temas |
| `canvas` | `#F7F8FC` | Fundo do app |
| `ink` | `#252B3B` (secundário `#697386`) | Texto e ícones |
| `line` | `#E9EBF1` | Bordas e divisores |
| `success` / `warning` / `danger` | `#287A55` / `#B77924` / `#C34F58` | Feedback semântico |

- Tipografia: **Manrope** em títulos, **Inter** na interface, **Literata** no conteúdo
  editorial/leitura e **Instrument Serif** no display da landing.
- Layout: sidebar fixa + header compacto + conteúdo centralizado; no mobile a sidebar vira
  drawer com focus trap/Escape e o editor troca entre abas Editar/Prévia.
- Temas: paletas em `frontend/src/data/themePalettes.js` (espelhadas em
  `backend/services/ebookFormat.js`); a capa e o leitor derivam do tema escolhido.
- Sombras em camadas, texturas de grain na landing, easings customizados
  (`cubic-bezier(0.23, 1, 0.32, 1)`).
- `focus-visible` em todos os controles, HTML semântico, `aria-pressed`/`aria-current`/
  `aria-live`/`aria-busy`, skeletons, empty states e suporte a `prefers-reduced-motion`.

### Animações

- **GSAP + ScrollTrigger** na landing para entradas e efeitos de scroll.
- **Framer Motion** para presença, drawer, listas e transições.
- `MotionConfig reducedMotion="user"` e checagem de `prefers-reduced-motion` para respeitar
  a preferência do sistema.
- A geração usa estágios baseados em tempo decorrido (não há progresso real do servidor);
  é uma escolha de UX simples, mas pode ser substituída por SSE em uma evolução.

### Acessibilidade e responsividade

- Labels explícitos, `aria-invalid`, `aria-describedby`, `role="alert"`, `aria-live`,
  `aria-busy`, `aria-pressed`.
- Skip link na landing.
- Drawer mobile com foco preso e Escape.
- Layout testado em 390 px sem overflow horizontal.
- `viewport-fit=cover` e `100dvh` para telas móveis.

### Landing page

Seções: Hero, Social Proof, Ebook Showcase, How It Works, Product Demo, Features,
Feature Spotlight, Templates, Benefits, Pricing, FAQ e Final CTA. Os dados de preços,
FAQ, features e e-books de demonstração são mockados em `src/data`; não há billing real.

---

## 12. Backend em detalhe

### Bootstrap e ordem de middlewares

```text
dotenv → morgan → express.json (5 MB) → urlencoded → cookieParser → static
→ cors → rotas → 404 → error handler EJS
```

- `bin/www` só sobe o servidor depois de conectar ao MongoDB e exige `JWT_SECRET`.
- O body limit de 5 MB é maior que o limite de 2 MB validado na rota, deixando margem para
  o envelope JSON.

### Rotas

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/health` | pública | status do serviço e do banco |
| POST | `/signUp` | pública | cria usuário e devolve JWT |
| POST | `/login` | pública | autentica e devolve JWT |
| POST | `/generateEbook` | Bearer + rate limit | gera o e-book |
| GET | `/ebooks` | Bearer | lista metadados do usuário |
| POST | `/ebooks` | Bearer | persiste um e-book gerado |
| GET | `/ebooks/:id` | Bearer | detalhe com HTML |
| PATCH | `/ebooks/:id` | Bearer | atualização parcial de `title` e/ou `html` (escopada por usuário) |
| DELETE | `/ebooks/:id` | Bearer | exclui |
| PATCH | `/users/me` | Bearer | atualiza nome (2–80 caracteres) |
| PATCH | `/users/me/password` | Bearer | confere senha atual com bcrypt e grava nova (8–128) |
| DELETE | `/users/me` | Bearer + rate limit | confere senha, apaga e-books do usuário, apaga a conta e encerra a sessão |

### Validação e limites

- Geração: `description`, `language`, `writingStyle` e `theme` não vazios; `chapters`
  inteiro entre 1 e 20.
- Persistência e edição: título ≤ 200, prompt ≤ 2.000, HTML ≤ 2 MB, capítulos 1–20;
  `PATCH /ebooks/:id` exige ao menos `title` ou `html` válido.
- Usuário: nome entre 2 e 80 caracteres; nova senha entre 8 e 128 e senha atual conferida;
  erros retornam `INVALID_INPUT`/`fields`, `INVALID_PASSWORD` ou `USER_NOT_FOUND`.
- IDs inválidos retornam 404 sem consultar o banco (`mongoose.isValidObjectId`).

### Segurança

- bcrypt com salt 10 e `select:false`.
- JWT HS256 com algoritmos explícitos e expiração.
- Toda query de e-book filtra por `user: req.user.id` no repositório (inclusive update e
  delete) — não há "buscar tudo e filtrar depois"; usuário nunca vem do body.
- Rate limit por usuário (5/15 min) com headers `RateLimit-*` e `Retry-After`.
- HTML gerado é tratado como não confiável: sanitização por allowlist editorial antes de
  leitura/edição/EPUB; o diálogo legado mantém iframe sandbox.
- Chaves de IA ficam apenas no backend, via `.env` (gitignored).
- Conexão de banco somente com MongoDB Atlas: `config/db.js` rejeita `mongodb://` local,
  hosts fora de `*.mongodb.net`, URI sem credenciais e flags de TLS inseguras; força TLS,
  `retryWrites` e `w=majority`, e redige a URI em mensagens de erro. `backend/.env` fica com
  permissão `600` e fora do git; o usuário de banco da aplicação deve ter apenas `readWrite`
  no banco `EbookFlow`.

### Logs e diagnóstico

- `morgan('dev')` para HTTP.
- `[ebook]` para etapas da geração.
- `[ai]` para retries, fallback e cooldown.
- `[generateEbook]` para erros com código e status.
- `npm run ai:check` imprime provedor, modelo, fallback, endpoint e status da chave, e faz
  uma chamada real.

### Lacunas conscientes de produção

- CORS aberto (`cors()`), sem allowlist.
- Rate limit e cooldown em memória — não são compartilhados entre instâncias.
- Geração síncrona: uma requisição HTTP longa; em produção, fila + SSE é mais adequado.
- 404 de rota de API cai no error handler EJS e devolve HTML, não JSON.
- Sem Helmet/CSP.
- Token em `localStorage` (trade-off de XSS vs simplicidade; cookie `httpOnly` seria mais
  seguro com CSRF protection).
- Sem verificação de e-mail, reset de senha real ou refresh token.

---

## 13. Testes e qualidade

### Estratégia

- `node:test` nativo, sem Jest/Vitest.
- **Injeção de dependências** para testar regras sem infraestrutura:
  - `createAuthMiddleware({ secret })`;
  - `createRateLimiter({ now, max, windowMs })`;
  - `createEbooksRouter({ repository, authenticate })`;
  - `generateEbookDocument(input, { sendPrompt })`;
  - `sendPrompt(options, { fetchImpl, sleep })`.
- Sem banco real e sem chamada real de IA nos testes: tudo é simulado.

### Cobertura por área

| Arquivo | O que cobre |
|---|---|
| `config/aiProvider.test.js` | presets, precedência de env, fallback provider, modelos, reasoning |
| `config/ai.test.js` | request, headers, fallback, cooldown, retries, erros HTTP, timeout, abort |
| `middleware/auth.test.js` | token válido, ausente, malformado, expirado, secret ausente |
| `middleware/rateLimit.test.js` | limite, headers, reset, isolamento por usuário, fallback por IP |
| `repositories/ebookRepository.test.js` | queries sempre escopadas por usuário (listar, buscar, atualizar, excluir, excluir por usuário) |
| `repositories/userRepository.test.js` | exclusão do usuário por id |
| `routes/ebooks.test.js` | CRUD, PATCH parcial, validação, 404, isolamento, HTML grande |
| `routes/users.test.js` | `PATCH /users/me` (nome, validação, 404), senha (senha atual, hash, erros) e exclusão de conta (senha obrigatória, senha errada, cascata de e-books, 404) |
| `routes/generateEbook.test.js` | auth e rate limit |
| `services/ebookGenerator.test.js` | pipeline, retry de outline/capítulo, erro propagado, abort |
| `services/ebookFormat.test.js` | parse, sanitização, temas, idiomas, render e print |
| `frontend/lib/validation.test.js` | login, cadastro, força de senha |
| `frontend/lib/ebookApi.test.js` | normalização de HTML, título, tradução de erros, payload |
| `frontend/lib/libraryStore.test.js` | listar, buscar, salvar, atualizar (PATCH), excluir, erros |
| `frontend/lib/preferences.test.js` | sanitização, merge parcial, reset e storage indisponível |
| `frontend/lib/userApi.test.js` | perfil, senha, exclusão de conta, `INVALID_INPUT`, `INVALID_PASSWORD`, `RATE_LIMITED`, rede e sessão |
| `frontend/lib/epub.test.js` | CRC32, estrutura ZIP, EPUB 3 (OPF/nav/capítulos) e nome do arquivo |
| `frontend/data/themePalettes.test.js` | paridade dos 8 temas entre landing e gerador |

O total é **123 testes no backend + 65 no frontend = 188**. Um fluxo E2E com Playwright
(landing, redirect protegido, login, templates, wizard, biblioteca, leitor, editor com
persistência, exportação HTML/EPUB, configurações e mobile 390 px) foi executado localmente
contra backend + Vite + MongoDB reais.

### Comandos

```bash
# backend
cd backend
npm test

# frontend
cd frontend
npm test
npm run lint
npm run typecheck
npm run build
```

### O que **não** é testado hoje

- E2E de navegador automatizado em CI (o fluxo Playwright foi executado manualmente local).
- Integração real com MongoDB e com provedores de IA.
- Testes de componentes React (a suíte frontend cobre módulos puros).
- Contrato automatizado entre paletas do backend e do frontend.

Declarar essas lacunas é mais forte em entrevista do que fingir cobertura total.

---

## 14. MongoDB vs PostgreSQL

Esta é a pergunta que mais aparece quando o projeto tem banco NoSQL. A resposta boa não é
"Mongo é mais rápido"; é **adequação ao padrão de acesso, ao modelo do domínio e ao estágio
do produto**.

### 14.1 O que este domínio precisa

- Duas entidades: **User** e **Ebook**.
- Relação 1:N simples (um usuário tem muitos e-books).
- Leitura principal: listar e-books de um usuário, ordenados por data.
- Escrita principal: criar um e-book com um documento HTML grande e um subobjeto de
  configurações.
- Sem joins, sem relatórios analíticos, sem agregações complexas.
- Schema que evoluiu rápido durante o desenvolvimento (temas, campos de settings, formato
  do HTML).
- Necessidade de iterar rápido em um projeto solo/portfólio.

### 14.2 Por que MongoDB encaixou

1. **O e-book é um agregado natural.**
   `title`, `prompt`, `html` e `settings` são lidos e escritos juntos. Um documento único
   representa exatamente a unidade de leitura/escrita. Não há join para montar a resposta.

2. **`settings` é 1:1 e sempre acompanha o e-book.**
   Embutir evita uma tabela extra e um join; é o padrão "embed what you read together".

3. **O schema mudou muito durante o produto.**
   Adicionar/alterar campos de `settings`, temas e metadados foi barato, sem migração
   formal. Em Postgres, `jsonb` também resolveria, mas o ODM já entrega validação e
   tipagem do subdocumento.

4. **A query principal é trivial e indexável.**
   `find({ user }).sort({ createdAt: -1 })` com índice composto `{ user: 1, createdAt: -1 }`.
   Não há necessidade de otimizador relacional.

5. **Os dados já são JSON.**
   O documento do banco, o shape da API e o estado do frontend falam a mesma língua. Isso
   reduz mapeamento e código.

6. **Operação simples para o escopo.**
   MongoDB Atlas gratuito; `db:init` cria coleções e sincroniza índices. Para um
   projeto de portfólio, o custo operacional é baixo.

7. **Atomicidade suficiente.**
   Cadastro = um documento. Criação de e-book = um documento. Não há transação
   multi-documento no fluxo atual.

8. **Evolução horizontal.**
   Se o produto crescer, sharding por `user` é uma rota natural. Isso não é usado hoje, mas
   o modelo não bloqueia.

### 14.3 O que PostgreSQL faria melhor

É importante reconhecer:

- **Integridade referencial forte**: FK `ebook.user → user.id`, `ON DELETE CASCADE`,
  `CHECK` para capítulos e limites.
- **Transações e consistência**: se surgirem billing, quotas, assinaturas e auditoria, o
  modelo relacional com transações é mais direto.
- **Consultas e relatórios**: SQL para métricas (e-books por período, por tema, por idioma),
  joins e agregações.
- **Busca textual**: `tsvector`/`pg_trgm` para buscar dentro dos e-books.
- **Migrações versionadas**: controle explícito de schema, importante com equipe maior.
- **Row Level Security**: isolamento multi-tenant no próprio banco.
- **JSONB**: daria flexibilidade para `settings` sem abrir mão de SQL.

### 14.4 Comparação ponto a ponto

| Critério | MongoDB | PostgreSQL | Neste projeto |
|---|---|---|---|
| Modelo do agregado | Documento único | Tabelas + join | **Mongo** favorece |
| Schema evolutivo | Flexível | Migrações (ou JSONB) | **Mongo** favorece |
| Integridade referencial | Manual/aplicação | FK e constraints | **Postgres** favorece |
| Transações multi-entidade | Suporta, mais cerimônia | Nativa | **Postgres** favorece |
| Consultas analíticas | Aggregation pipeline | SQL maduro | **Postgres** favorece |
| Texto grande | Documento até 16 MB | `text` + TOAST | Empate |
| Busca textual | Text index/Atlas Search | `tsvector` | **Postgres** favorece |
| Query principal | `find({user})` + índice | `WHERE user_id` + índice | Empate |
| Operação local | Simples | Simples | Empate |
| Escala horizontal | Sharding nativo | Réplicas/particionamento | **Mongo** favorece |
| Maturidade relacional | — | Altíssima | **Postgres** favorece |

### 14.5 Como seria em PostgreSQL

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ebooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  prompt VARCHAR(2000) NOT NULL,
  html TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ready' CHECK (status IN ('ready')),
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chapters_range CHECK (
    (settings->>'chapters')::int BETWEEN 1 AND 20
  )
);

CREATE INDEX ebooks_user_created_idx
  ON ebooks (user_id, created_at DESC);
```

O fluxo seria praticamente o mesmo; mudariam o driver/ORM (Prisma, Drizzle, Knex) e a
camada de repositório. Ou seja: **Postgres também daria conta**. A escolha do Mongo não foi
por impossibilidade do relacional.

### 14.6 Quando eu migraria

Sinais de que o relacional passaria a valer mais:

- billing, planos, limites por plano e histórico de uso;
- relatórios e dashboards analíticos;
- edição por capítulo com versionamento;
- busca full-text dentro do conteúdo;
- múltiplas entidades com integridade forte (equipes, permissões, comentários);
- necessidade de transações entre agregados.

Estratégia híbrida possível: **Postgres** para billing/identidade/analytics e **Mongo ou
object storage** para o conteúdo dos e-books. Não precisa ser uma guerra de religião.

### 14.7 Resposta pronta para entrevista

> "Escolhi MongoDB porque o e-book é um agregado: título, HTML e configurações são lidos e
> escritos juntos, e a query principal é uma lista por usuário coberta por um índice
> composto. O schema também mudou bastante durante o produto, então a flexibilidade ajudou.
> Mas não foi porque Postgres não daria conta — com uma coluna `text` para o HTML e `jsonb`
> para as configurações, funcionaria igualmente bem. Se o produto ganhasse billing,
> relatórios e integridade referencial forte, eu migraria a parte transacional para
> Postgres ou usaria os dois bancos com responsabilidades diferentes."

Essa resposta mostra domínio do trade-off, não apego a tecnologia.

---

## 15. Decisões e trade-offs

| Decisão | Alternativa | Por que foi escolhido | Custo |
|---|---|---|---|
| Persistir HTML final | Guardar capítulos estruturados | Fidelidade de preview/download e simplicidade | Edição por seções via sanitização/serialização, sem versionamento estruturado por capítulo |
| Geração sequencial | Paralelizar capítulos | Coerência narrativa e menos rate limit | Latência maior |
| Fallback em cascata | Um único modelo | Produto continua funcionando em free tier | Complexidade de configuração e logs |
| Cooldown em memória | Redis | Simples e suficiente para uma instância | Não compartilha entre réplicas |
| JWT em `localStorage` | Cookie `httpOnly` | Simplicidade e API stateless | Superfície de XSS |
| Rate limit em memória | Redis/API gateway | Sem infraestrutura extra | Não escala horizontalmente |
| Sanitização blocklist + sandbox | Sanitizador dedicado | Defesa em profundidade sem dependência | Regex não é parser completo |
| Geração síncrona | Fila + SSE/WebSocket | Menos peças móveis no MVP | Requisição longa e sem progresso real |
| Sem React Query | `useState`/`useEffect` | Escopo pequeno | Cache/invalidação manual |
| Paletas duplicadas no backend | Pacote compartilhado | Processos separados, simplicidade | Risco de divergência |
| API URL em `helper.js` | `VITE_API_URL` | Zero configuração local | Precisa mudar código por ambiente |
| CORS aberto | Allowlist | Agilidade de desenvolvimento | Risco em produção |
| Preços/FAQ mockados | Backend de billing | Foco no core de geração | Landing não é transacional |

---

## 16. Limitações e roadmap

### Limitações atuais (honestas)

1. **Geração síncrona**: uma requisição pode durar minutos; sem progresso real do servidor.
2. **Rate limit e cooldown em memória**: não funcionam corretamente com múltiplas instâncias.
3. **CORS aberto** e ausência de Helmet/CSP.
4. **Token em `localStorage`**.
5. **Listagem busca o HTML no banco** e só o remove na serialização; um `.select('-html')`
   no repositório evitaria transferir o documento inteiro.
6. **Sem paginação** na biblioteca.
7. **Edição de capítulos** atua nas seções do HTML original (título do e-book, título e
   corpo de cada seção); ainda não há histórico, versionamento nem estrutura por blocos.
8. **Sem verificação de e-mail, reset de senha ou refresh token** (perfil, troca de senha
   com senha atual e exclusão de conta com confirmação já existem em Configurações).
9. **Sem testes E2E versionados** no repositório/CI.
10. **Bundle principal acima de 500 kB** (aviso do Vite); a landing é lazy, mas ainda há
    espaço para code splitting.
11. **404 de API** cai no handler EJS e devolve HTML.
12. **Paletas frontend/backend** sincronizadas manualmente.
13. **Preços, FAQ e dados de demonstração** são mockados; não há cobrança.

### Roadmap priorizado

1. Fila de geração (BullMQ/Redis) + SSE para progresso real.
2. Redis para rate limit e cooldown compartilhados.
3. `select('-html')` na listagem + paginação.
4. Sanitizador HTML dedicado e CSP.
5. Testes E2E com Playwright no CI.
6. ~~Edição de capítulos~~ — **feito** (edição das seções existentes + preview + salvamento).
7. ~~Exportação PDF/EPUB~~ — **feito** (PDF via impressão, EPUB 3 client-side e HTML).
8. Versionamento/estrutura por blocos e histórico de edições.
8. OAuth, verificação de e-mail e reset de senha.
9. Billing e limites por plano.
10. Docker Compose + CI/CD + observabilidade.

---

## 17. Como explicar em entrevista

### Pitch de 60 segundos

> "E-bookFlow é uma aplicação fullstack que transforma um briefing em um e-book completo
> com IA. O usuário escolhe tom, tema, idioma e número de capítulos; o backend monta um
> outline em JSON, escreve introdução, capítulos e conclusão, e renderiza um HTML autônomo
> com capa e sumário. O diferencial é a resiliência: fallback entre modelos e provedores,
> cooldown de cota, cancelamento de ponta a ponta e isolamento por usuário. No frontend,
> React 19 com React Router, Tailwind e animações; no backend, Express, MongoDB, JWT e uma
> camada de IA testável com injeção de dependências. São 188 testes automatizados."

### Walkthrough de 3 minutos

1. **Produto** — landing → cadastro → login → dashboard → gerar (wizard 3 etapas) →
   biblioteca → leitor → editor → exportar PDF/EPUB/HTML → configurações.
2. **Geração** — outline → introdução → capítulos → conclusão → HTML; N+3 chamadas.
3. **Resiliência** — retries, fallback same-provider, fallback cross-provider, cooldown.
4. **Segurança** — bcrypt, JWT, queries por usuário, rate limit, sanitização/sandbox.
5. **Qualidade** — DI nos testes, 188 testes, lint/typecheck/build, fluxo E2E manual.
6. **Trade-offs** — Mongo vs Postgres, geração sequencial, HTML final vs estruturado.

### Perguntas prováveis (com respostas curtas)

**1. Por que MongoDB e não PostgreSQL?**
Porque o e-book é um agregado lido/escrito junto e a query principal é uma lista por usuário
com índice composto; o schema evoluiu rápido. Mas Postgres com `text` + `jsonb` também
funcionaria — se o produto ganhar billing/relatórios, eu migraria a parte transacional.

**2. Como você garante que um usuário não acessa o e-book de outro?**
Toda query do repositório inclui `user: req.user.id`; o `GET /ebooks/:id` e o `DELETE`
buscam por `{ _id, user }`. Não existe buscar por ID e filtrar depois. O teste cobre
explicitamente o caso "e-book de outro usuário → 404".

**3. Como funciona o fallback de IA?**
O `sendPrompt` monta uma lista de alvos: modelo principal, fallbacks do mesmo provedor e
fallbacks do outro provedor. Cada alvo tem chave, base URL e configuração próprios. Erros
recuperáveis disparam retry e depois fallback; cota diária entra em cooldown (1 h por padrão
ou o `retryAfter` do provedor).

**4. Por que a geração é sequencial?**
Porque cada capítulo recebe o outline completo e o resumo da sua seção; paralelizar
quebraria a progressão e aumentaria repetição e rate limit. O custo é latência.

**5. O que acontece se o usuário cancelar?**
O `AbortController` do browser aborta o fetch; o Express escuta `res.on('close')` e aborta o
controller do servidor; o sinal chega ao fetch do provedor. A rota responde 499 e nenhuma
cota é desperdiçada.

**6. Como você evita XSS no HTML gerado pela IA?**
Três camadas: sanitização no servidor (remove script/style/eventos/URLs perigosas), escape
de metadados no template e renderização em iframe com sandbox, inclusive ao abrir em nova
aba (wrapper com iframe). É blocklist + sandbox; para produção de alto risco eu usaria um
sanitizador dedicado.

**7. Como você testa sem chamar a IA de verdade?**
Injeção de dependências: o gerador recebe `sendPrompt`, o `sendPrompt` recebe `fetchImpl` e
`sleep`, o router recebe repositório e middleware. Os testes simulam respostas, erros 429,
timeout, abort e cota esgotada.

**8. O que acontece se a IA falhar no meio da geração?**
O capítulo é tentado duas vezes; se continuar inválido, o erro sobe tipado. O fallback de
transporte já tentou outros modelos/provedores. O frontend mostra mensagem específica e
preserva o briefing. Se o HTML foi gerado mas o save falhou, oferece download.

**9. Como você escalaria para 10 mil usuários?**
Tirar rate limit/cooldown da memória (Redis), transformar geração em fila com workers,
progresso via SSE/WebSocket, paginação e projeção na listagem, CORS allowlist, observabilidade
e, se necessário, sharding por usuário.

**10. Por que não usou React Query/Redux?**
O estado é pequeno e local; o custo de uma lib global não se pagava. Com mais telas e cache
compartilhado, React Query seria o próximo passo.

**11. Como funciona o sistema de temas?**
8 paletas compartilhadas entre landing e gerador no frontend; o backend tem a definição
completa (paleta, fontes, capa, página) e resolve por ID ou keyword. IDs antigos continuam
como aliases para não quebrar e-books salvos. A capa do card usa a mesma paleta e uma
variante visual por tema.

**12. Qual foi o maior desafio?**
Fazer a geração ser confiável em modelos gratuitos: respostas truncadas, cotas diárias,
timeouts e modelos indisponíveis. A solução foi separar transporte (retry/fallback/cooldown)
de orquestração (outline/capítulos) e validar cada etapa antes de seguir.

### Frases que demonstram senioridade

- "O Mongo foi uma escolha de adequação ao agregado, não uma aposta de performance."
- "A geração sequencial é um trade-off deliberado entre latência e coerência editorial."
- "O iframe com sandbox é a segunda camada; a primeira é a sanitização no servidor."
- "O rate limit em memória funciona para uma instância; para escala horizontal, Redis."
- "O teste não prova que a IA escreve bem; prova que o sistema se comporta sob falha."
- "Eu prefiro expor a limitação no README a esconder atrás de uma demo feliz."

---

## 18. Glossário rápido

| Termo | Significado no projeto |
|---|---|
| **Briefing** | Texto livre do usuário descrevendo o e-book |
| **Outline** | JSON com título, subtítulo, tagline e lista de capítulos |
| **Fragmento** | Trecho HTML de uma seção (introdução, capítulo, conclusão) |
| **Documento final** | HTML autônomo com capa, sumário, CSS e conteúdo |
| **Fallback** | Tentar outro modelo/provedor quando o atual falha |
| **Cooldown** | Período em que um modelo com cota esgotada é ignorado |
| **Rate limit** | Limite de gerações por usuário em uma janela de tempo |
| **Sandbox** | Atributo do iframe que restringe o que o HTML pode fazer |
| **Agregado** | Conjunto de dados lido/escrito como uma unidade (o e-book) |
| **DI** | Injeção de dependências, usada para testar sem infraestrutura |
| **SSE** | Server-Sent Events, evolução para progresso real |

---

## 19. Mapa de arquivos-chave

| Arquivo | Por que ler |
|---|---|
| `backend/app.js` | Ordem de middlewares e montagem das rotas |
| `backend/config/aiProvider.js` | Resolução de provedor/modelo/fallback |
| `backend/config/ai.js` | Retries, cooldown, fallback e erros tipados |
| `backend/services/ebookGenerator.js` | Pipeline editorial |
| `backend/services/ebookPrompts.js` | Prompts por etapa |
| `backend/services/ebookFormat.js` | Parse, sanitização, temas e HTML final |
| `backend/routes/index.js` | Auth e geração |
| `backend/routes/ebooks.js` | CRUD, PATCH parcial e contratos da biblioteca |
| `backend/routes/users.js` | Perfil, senha e exclusão de conta (`PATCH /users/me`, `/users/me/password`, `DELETE /users/me`) |
| `backend/repositories/ebookRepository.js` | Isolamento por usuário (list/get/update/delete) |
| `backend/repositories/userRepository.js` | Busca e atualização de nome/senha |
| `backend/middleware/auth.js` | Verificação JWT |
| `backend/middleware/rateLimit.js` | Janela deslizante |
| `backend/models/ebookModel.js` | Schema, índice e `toJSON` |
| `frontend/src/App.jsx` | Rotas, aliases e lazy loading |
| `frontend/src/pages/Dashboard.jsx` | Indicadores, recentes e modelos em destaque |
| `frontend/src/pages/GenerateEbook.jsx` | Wizard 3 etapas, estados, cancelamento e preferências |
| `frontend/src/pages/MyEbooks.jsx` | Biblioteca, busca/filtros e delete otimista |
| `frontend/src/pages/EbookViewer.jsx`, `EbookEditor.jsx`, `EbookExport.jsx` | Leitura, edição e exportação |
| `frontend/src/pages/TemplatesGallery.jsx`, `Settings.jsx` | Galeria de templates e configurações |
| `frontend/src/lib/ebookApi.js` | Geração e normalização de HTML |
| `frontend/src/lib/ebookDocument.js` | Parse/sanitização/serialização de capítulos |
| `frontend/src/lib/libraryStore.js` | Persistência e mapeamento de view (inclui `updateEbook`) |
| `frontend/src/lib/userApi.js`, `preferences.js` | Perfil/senha e preferências persistidas |
| `frontend/src/lib/epub.js`, `zip.js`, `download.js` | EPUB 3, ZIP armazenado, download e impressão PDF |
| `frontend/src/components/ebook/EbookReader.jsx`, `EbookCard.jsx`, `EbookCover.jsx` | Leitor, card e capa por tema |
| `frontend/src/data/themePalettes.js` | Fonte única das 8 paletas |
| `frontend/src/data/generationOptions.js` | Estilos, temas, idiomas e capítulos |
| `frontend/src/pages/Landing.tsx` | Composição da landing |
| `frontend/tailwind.config.js`, `src/index.css` | Tokens Soft Indigo & Sage, fontes e prose |

---

## 20. Checklist de demonstração

Para rodar e mostrar o projeto:

1. Atlas: `backend/.env` com `DBURI` do MongoDB Atlas (`mongodb+srv://…`) e
   `DB_NAME=EbookFlow`. O backend não possui fallback local; use um usuário de aplicação
   com papel `readWrite` apenas no banco `EbookFlow`.
2. `cd backend && npm install && npm run db:init && npm start`.
3. `cd frontend && npm install && npm run dev`.
4. Abrir `http://localhost:5173` → landing.
5. Criar conta → login → dashboard.
6. Gerar um e-book com **5 capítulos** para a demo ser mais rápida.
7. Mostrar os estágios, o timer e o botão de cancelar.
8. Ao final, abrir o leitor, ajustar o tamanho da fonte, editar uma seção no editor, salvar
   e mostrar a prévia ao vivo.
9. Abrir a exportação e mostrar o EPUB/HTML baixado e o PDF pela janela de impressão.
10. Mostrar biblioteca (busca/filtros/delete otimista), galeria de templates, configurações
    (perfil, senha, preferências) e o drawer mobile em 390 px.
11. Se quiser demonstrar engenharia: rodar `npm test` nos dois lados e
    `cd backend && npm run ai:check` para mostrar o diagnóstico do provedor.

> Dica para entrevista: não tente mostrar tudo. Escolha **um fluxo feliz** (gerar) e **uma
> falha** (cancelar ou erro de cota). O contraste entre os dois mostra maturidade.

---

<div align="center">
  <sub>Documento técnico do E-bookFlow — feito para estudar, demonstrar e defender o projeto.</sub>
</div>
