<div align="center">
  <img src="docs/banner.svg" alt="E-bookFlow — da ideia ao e-book publicado" width="100%" />
  <br /><br />

  <strong>Transforme um briefing em um e-book completo — estrutura, texto e design — com uma cadeia de IA que não desiste.</strong>

  <p>
    <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
    <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
    <img alt="Tailwind CSS 3" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" />
    <img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white" />
    <img alt="Express 4" src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" />
  </p>
  <p>
    <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white" />
    <img alt="JWT HS256" src="https://img.shields.io/badge/Auth-JWT_HS256-000000?logo=jsonwebtokens&logoColor=white" />
    <img alt="OpenRouter" src="https://img.shields.io/badge/IA-OpenRouter-8B5CF6" />
    <img alt="Gemini fallback" src="https://img.shields.io/badge/Fallback-Gemini-4285F4?logo=google&logoColor=white" />
    <img alt="132 testes" src="https://img.shields.io/badge/Testes-132_passing-2C5247" />
  </p>

  <a href="#sobre-o-projeto">Sobre</a> · <a href="#interface">Interface</a> · <a href="#funcionalidades">Funcionalidades</a> · <a href="#tecnologias">Tecnologias</a> · <a href="#arquitetura">Arquitetura</a> · <a href="#api">API</a> · <a href="#como-rodar">Como rodar</a>
</div>

---

## Sobre o projeto

O **E-bookFlow** é uma aplicação full stack que conduz o usuário de uma ideia solta até um e-book diagramado, pronto para leitura e download. O produto combina uma experiência editorial cuidadosa no frontend com um backend que orquestra geração de conteúdo por IA, persistência por usuário e uma cadeia de fallback entre provedores.

O diferencial não é apenas "chamar uma IA": é fazer isso de forma **confiável, segura e apresentável** — com feedback de etapas na interface, cancelamento real da requisição, isolamento de dados, limites de uso e recuperação automática quando um modelo gratuito esgota a cota.

> **Em uma frase:** React 19 + Node.js + MongoDB + IA generativa, com engenharia suficiente para continuar funcionando quando o provedor falha.

### O problema que o projeto resolve

Criar um e-book envolve três trabalhos diferentes: **estruturar** a narrativa, **escrever** milhares de palavras mantendo coerência e **diagramar** o resultado. O E-bookFlow automatiza o pipeline inteiro em uma única experiência, mantendo o usuário no controle do briefing, do estilo, do tema, do idioma e da quantidade de capítulos.

---

## Interface

### Landing page

![Landing page do E-bookFlow](docs/screenshots/landing.png)

### Aplicação

| Dashboard | Gerar e-book |
|:---:|:---:|
| ![Dashboard com biblioteca](docs/screenshots/dashboard.png) | ![Formulário de geração](docs/screenshots/generate.png) |

### Autenticação e responsividade

<p align="center">
  <img src="docs/screenshots/login.png" alt="Tela de login" width="72%" />
  <img src="docs/screenshots/landing-mobile.png" alt="Landing page no mobile" width="19%" />
</p>

> Capturas feitas a partir do build de produção. Os e-books exibidos no dashboard são dados de demonstração.

---

## Destaques

| | |
|---|---|
| **IA resiliente** | Fallback em cascata entre modelos e provedores, cooldown de cotas esgotadas, timeouts, retries e códigos de erro semanticamente traduzidos para o usuário. |
| **Segurança por padrão** | Senhas com bcrypt, JWT HS256, rotas protegidas, consultas sempre filtradas por `req.user.id`, validação de entrada e preview de HTML gerado em iframe sandboxed. |
| **Design de produto** | Landing page cinematográfica, dashboard, gerador com feedback de progresso e biblioteca com capas geradas a partir do tema escolhido. |
| **Engenharia testável** | 132 testes automatizados, injeção de dependências em middleware/rotas/provider de IA e testes de contrato para erros, fallback e cooldown. |

---

## Funcionalidades

| Área | O que está pronto |
|---|---|
| **Conta e sessão** | Cadastro, login, hash de senha com bcrypt, JWT com expiração, persistência de sessão e rotas privadas com redirecionamento. |
| **Geração com IA** | Briefing em linguagem natural, 4 estilos de escrita, 4 temas editoriais, 4 idiomas e presets de 5 a 12 capítulos (API aceita 1–20). |
| **Pipeline editorial** | Outline em JSON → introdução → capítulos sequenciais → conclusão → documento HTML completo com capa e sumário. |
| **Feedback em tempo real** | Cronômetro, etapas de geração, estado de cancelamento e tratamento de erro com mensagens específicas por código. |
| **Biblioteca pessoal** | Listagem, prévia em modal, download em HTML, exclusão otimista e abertura direta após a geração. |
| **Dashboard** | Saudação personalizada, contadores, atalhos e lista de e-books recentes com skeleton, empty state e retry. |
| **Landing page** | Hero animado, demonstração visual, templates, benefícios, pricing, FAQ e CTA — construída com GSAP, ScrollTrigger e Framer Motion. |
| **Exportação** | Download do HTML autocontido; o arquivo também pode ser impresso em PDF pelo navegador. |
| **Qualidade** | Lint com Oxlint, typecheck com TypeScript estrito, build de produção e testes de backend e frontend. |

---

## Tecnologias

### Frontend

| Tecnologia | Uso no projeto | Por que importa |
|---|---|---|
| **React 19** | SPA com componentes funcionais, `lazy` para a landing e composição de layouts. | Base moderna, previsível e componentizada. |
| **Vite 8** | Dev server, HMR e build de produção. | Feedback loop rápido e build enxuto. |
| **React Router 7** | Rotas públicas/privadas, layout aninhado, `Navigate` e estado de navegação. | Separação clara entre landing, autenticação e área logada. |
| **Tailwind CSS 3.4** | Design tokens, paleta editorial da aplicação e paleta escura da landing, responsividade e estados de foco. | Consistência visual sem CSS disperso. |
| **GSAP 3 + ScrollTrigger** | Animações de entrada e scroll da landing page. | Movimento com controle fino de timeline. |
| **Framer Motion 14** | Transições de layout, presença de elementos, `AnimatePresence` e respeito a `prefers-reduced-motion`. | Interações fluidas e acessíveis. |
| **Lucide React** | Ícones vetoriais consistentes. | Linguagem visual coesa e leve. |
| **Sonner** | Toasts de sucesso, erro, loading e cancelamento. | Feedback não bloqueante e claro. |
| **JavaScript + TypeScript** | Código de produto em JSX e camada de landing/tipos em TS com `strict`. | Pragmatismo com segurança de tipos onde agrega. |
| **Oxlint + `tsc --noEmit`** | Lint e checagem estática no fluxo local e antes do build. | Menos ruído e regressões antes do deploy. |

### Backend

| Tecnologia | Uso no projeto | Por que importa |
|---|---|---|
| **Node.js 20+** | Runtime com `fetch` nativo, `AbortController` e `node:test`. | Menos dependências e APIs modernas. |
| **Express 4** | API REST, middlewares e composição de rotas. | Simplicidade e controle explícito do fluxo. |
| **MongoDB + Mongoose 9** | Persistência de usuários e e-books, schemas, índices e timestamps. | Modelagem flexível para documentos HTML longos. |
| **JWT (HS256)** | Emissão e verificação de tokens com expiração configurável. | Autenticação stateless e simples de escalar. |
| **bcryptjs** | Hash de senhas com salt. | Nunca armazenar senha em texto puro. |
| **dotenv** | Configuração por ambiente. | Deploy sem segredos no código. |
| **CORS + Morgan + cookie-parser** | Política de origem, logs HTTP e parsing de cookies. | Base operacional pronta para desenvolvimento. |
| **EJS** | Views legadas do scaffold Express. | Compatibilidade com a estrutura inicial. |

### IA e qualidade

| Tecnologia | Uso no projeto | Por que importa |
|---|---|---|
| **OpenRouter** | Provedor principal via endpoint OpenAI-compatible. | Acesso a modelos gratuitos com uma única interface. |
| **Google Gemini** | Fallback entre provedores via endpoint OpenAI-compatible. | Continuidade quando a cota gratuita da OpenRouter acaba. |
| **`stealth/tinsel-alpha`** | Modelo padrão para capítulos longos em HTML. | Melhor relação velocidade/qualidade medida no projeto. |
| **Nemotron Ultra + Gemini Flash-Lite** | Fallbacks de modelo e de provedor. | Degradação graciosa em vez de erro. |
| **`node:test`** | 93 testes de backend. | Testes nativos, rápidos e sem framework extra. |
| **Testes de frontend** | 39 testes de validação, cliente de API e biblioteca. | Contratos de UI e erros cobertos. |

---

## Arquitetura

```mermaid
flowchart LR
  subgraph Browser[Frontend React 19]
    UI["Landing + área autenticada"]
    Router["React Router 7"]
    Client["ebookApi · libraryStore"]
    UI --> Router --> Client
  end

  subgraph Server[Backend Express 4]
    API["REST API"]
    Auth["JWT + bcrypt"]
    Limit["Rate limit por usuário"]
    Gen["ebookGenerator"]
    Provider["aiProvider"]
    Repo["ebookRepository"]
    API --> Auth --> Limit
    Limit --> Gen --> Provider
    API --> Repo
  end

  Client -->|"HTTPS · Bearer token"| API
  Provider --> OR["OpenRouter · tinsel-alpha"]
  Provider -.->|"fallback"| NM["Nemotron Ultra"]
  Provider -.->|"fallback"| GM["Gemini 3.8 Flash"]
  GM -.->|"fallback"| GL["Gemini 3.5 Flash-Lite"]
  Repo --> DB[("MongoDB")]
  Auth --> DB
```

### Fluxo de uma geração

1. O usuário envia o briefing e as opções pela interface.
2. O frontend valida o prompt e abre um `AbortController`.
3. A API autentica o JWT e aplica o rate limit por usuário.
4. O `ebookGenerator` monta o outline em JSON e valida a estrutura.
5. Introdução, capítulos e conclusão são gerados em sequência, preservando o contexto do outline.
6. O HTML final é renderizado com capa, sumário, tipografia e paleta do tema.
7. O e-book é persistido no MongoDB, vinculado ao usuário, e aberto na biblioteca.
8. Se o cliente cancelar, o sinal é propagado até a requisição do provedor de IA.

> A geração é sequencial por design: cada capítulo recebe o outline completo e o resumo da seção, o que preserva coerência e evita custos desnecessários com chamadas paralelas.

---

## Pipeline de IA

```mermaid
flowchart LR
  B["Briefing"] --> O["Outline JSON"]
  O --> I["Introdução"]
  I --> C["Capítulo 1…N"]
  C --> F["Conclusão"]
  F --> H["HTML final"]
```

### Cadeia de fallback

| Nível | Provedor | Modelo | Papel |
|---|---|---|---|
| 1 | OpenRouter | `stealth/tinsel-alpha` | Principal: rápido e gratuito para capítulos longos. |
| 2 | OpenRouter | `nvidia/nemotron-3-ultra-550b-a55b:free` | Mesmo provedor, quando o principal falha ou trunca. |
| 3 | Google Gemini | `gemini-3.8-flash` | Troca de provedor quando a OpenRouter não responde. |
| 4 | Google Gemini | `gemini-3.5-flash-lite` | Cota maior quando o 3.8 Flash esgota. |

**Resiliência implementada:**

- Fallback **entre modelos** e **entre provedores**, com chave, base URL, modelo e headers corretos para cada um.
- **Cooldown em memória** para modelos com cota diária esgotada, evitando pagar o 429 lento a cada chamada.
- **Retries** com backoff apenas para erros recuperáveis.
- **Timeouts** configuráveis e cancelamento propagado.
- **Detecção de resposta truncada** (`finish_reason: length`) e de resposta vazia.
- **Reasoning effort** ajustável por provedor para não consumir o orçamento de saída.
- Modelos, provedores, timeouts e limites configuráveis por variáveis de ambiente.

### Limites do free tier

| Provedor | Limite observado |
|---|---|
| OpenRouter (modelos `:free`) | 20 req/min · 50 req/dia para contas com menos de US$ 10 em créditos |
| Gemini 3.8 Flash | 20 req/dia |
| Gemini 3.5 Flash-Lite | Cota maior, usada como última camada |

Como um e-book consome `N + 3` chamadas (outline + introdução + N capítulos + conclusão), o fallback entre provedores é o que mantém o produto utilizável em contas gratuitas.

---

## Segurança

- **Senhas** nunca são armazenadas em texto puro: bcrypt com salt e `select: false` no schema.
- **JWT HS256** com expiração configurável e verificação de algoritmo explícita.
- **Rotas privadas** protegidas por middleware; o frontend também redireciona sessões inválidas.
- **Isolamento por usuário**: toda leitura, criação e exclusão de e-book é filtrada por `req.user.id` na camada de repositório.
- **Validação de entrada** em todas as rotas: limites de título (200), prompt (2.000), HTML (2 MB) e capítulos (1–20).
- **Rate limit** de geração por usuário (5 requisições / 15 min por padrão), com headers `RateLimit-*` e `Retry-After`.
- **HTML gerado por IA** é exibido em `iframe` com `sandbox` e `referrerPolicy="no-referrer"`; a prévia em nova aba também usa sandbox e remove `opener`.
- **Segredos** ficam apenas no backend, via `.env` (gitignored). Nenhuma chave de IA chega ao navegador.
- **AbortController** encerra a requisição ao provedor quando o cliente cancela ou desconecta.

> Para produção, os próximos passos são restringir o CORS a uma allowlist, mover o rate limit para Redis e adicionar headers de segurança (Helmet/CSP).

---

## API

Base local: `http://localhost:3000`

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `GET` | `/health` | Pública | Status do serviço e da conexão com o MongoDB. |
| `POST` | `/signUp` | Pública | Cria usuário e devolve JWT + perfil. |
| `POST` | `/login` | Pública | Autentica e devolve JWT + perfil. |
| `POST` | `/generateEbook` | Bearer + rate limit | Gera o e-book e devolve HTML, título e metadados. |
| `GET` | `/ebooks` | Bearer | Lista os e-books do usuário autenticado. |
| `POST` | `/ebooks` | Bearer | Persiste um e-book gerado. |
| `GET` | `/ebooks/:id` | Bearer | Retorna um e-book do usuário, incluindo HTML. |
| `DELETE` | `/ebooks/:id` | Bearer | Exclui um e-book do usuário. |

### Exemplo — gerar e-book

```http
POST /generateEbook
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "description": "Um guia prático para criar o hábito de ler todos os dias, mesmo com uma rotina corrida.",
  "language": "Portuguese (Brazil)",
  "languageId": "pt-BR",
  "numberOfChapters": 8,
  "writingStyle": "Educational: didactic, structured and progressive",
  "theme": "Modern: contemporary color, grid-based composition and a strong visual presence",
  "themeId": "modern"
}
```

```json
{
  "success": true,
  "msg": "Ebook generated successfully!",
  "response": "<!DOCTYPE html>...",
  "title": "Leia Todos os Dias em 10 Minutos",
  "meta": {
    "chapters": 8,
    "language": "pt-BR",
    "theme": "modern",
    "generatedAt": "2026-12-07T18:00:00.000Z"
  }
}
```

### Códigos de erro

| Código | Significado |
|---|---|
| `AUTH_REQUIRED` / `AUTH_INVALID` | Token ausente, inválido ou expirado. |
| `INVALID_INPUT` | Campos obrigatórios ausentes ou fora dos limites. |
| `RATE_LIMITED` | Limite de gerações por usuário atingido. |
| `NOT_FOUND` | E-book inexistente ou pertencente a outro usuário. |
| `AI_MODEL_UNAVAILABLE` | Modelo bloqueado ou indisponível no provedor. |
| `AI_RATE_LIMITED` | Limite de uso do provedor de IA. |
| `AI_CREDITS_EXHAUSTED` | Créditos ou cota do provedor esgotados. |
| `AI_AUTH_FAILED` | Chave de API inválida ou sem permissão. |
| `AI_TIMEOUT` | Provedor excedeu o tempo limite. |
| `AI_INCOMPLETE` / `AI_EMPTY` | Resposta truncada ou vazia. |
| `AI_PROVIDER_ERROR` | Falha temporária de transporte ou 5xx. |
| `AI_NOT_CONFIGURED` | Chave ausente ou inválida para o provedor ativo. |
| `AUTH_NOT_CONFIGURED` | `JWT_SECRET` ausente no ambiente do servidor. |
| `SERVER_ERROR` | Falha inesperada ao processar a requisição. |
| `ABORTED` | Geração cancelada pelo cliente. |

---

## Modelo de dados

```text
User
├── name        string, 2+
├── email       string, único, lowercase
├── password    string, hash bcrypt, select:false
└── timestamps

Ebook
├── user        ObjectId → User (obrigatório)
├── title       string, até 200
├── prompt      string, até 2.000
├── html        string, documento completo
├── status      "ready"
├── settings    { style, theme, language, chapters }
├── generatedAt date
├── timestamps
└── índice      { user: 1, createdAt: -1 }
```

O índice composto `{ user, createdAt }` cobre a consulta mais frequente da biblioteca: listar os e-books do usuário em ordem cronológica decrescente.

---

## Design system

O produto tem duas linguagens visuais deliberadamente distintas:

- **Landing page**: fundo `night`, tipografia clara, gradientes violeta, grid sutil e animações de entrada.
- **Aplicação**: estética editorial em papel (`paper`/`ink`), verde-pinho (`pine`) como cor de ação e tipografia serifada para títulos.

| Token | Valor | Uso |
|---|---|---|
| Display | Instrument Serif | Títulos e capas |
| Sans | Inter | Interface e corpo |
| Grotesk | Manrope | Landing e números |
| Ação | `#2C5247` (pine) | Botões e foco |
| Destaque | `#8B5CF6` (iris) | Landing e IA |
| Papel | `#FBFAF7` | Fundo da aplicação |
| Tinta | `#191817` | Texto principal |

**Detalhes de implementação:** texturas de grão em SVG inline, sombras em camadas, transições com curvas customizadas, `focus-visible` em todos os controles, skeletons de carregamento, empty states ilustrados e respeito a `prefers-reduced-motion`.

---

## Estrutura do projeto

```text
e-book-gen/
├── backend/
│   ├── bin/www                  # bootstrap HTTP
│   ├── config/
│   │   ├── ai.js                # retries, fallback, cooldown, erros
│   │   ├── aiProvider.js        # presets e resolução por ambiente
│   │   └── db.js                # conexão MongoDB
│   ├── middleware/
│   │   ├── auth.js              # JWT HS256
│   │   └── rateLimit.js         # janela deslizante em memória
│   ├── models/                  # User e Ebook
│   ├── repositories/            # consultas isoladas por usuário
│   ├── routes/                  # auth, geração e CRUD
│   ├── services/
│   │   ├── ebookGenerator.js    # orquestração do pipeline
│   │   ├── ebookPrompts.js      # prompts por etapa
│   │   └── ebookFormat.js       # parsing, HTML e temas
│   ├── scripts/
│   │   ├── checkAi.js           # diagnóstico real dos provedores
│   │   └── initDb.js            # coleções e índices
│   └── app.js
├── frontend/
│   └── src/
│       ├── components/          # app, auth, ebook, landing, ui
│       ├── data/                # estilos, temas, idiomas, templates
│       ├── hooks/               # formulários, títulos, mídia queries
│       ├── lib/                 # API, sessão, biblioteca, download
│       ├── pages/               # Landing, Login, Dashboard, Generate…
│       └── index.css            # tokens e camadas Tailwind
├── docs/
│   ├── banner.svg
│   └── screenshots/             # landing, dashboard, geração, login e mobile
└── README.md
```

---

## Como rodar

### Pré-requisitos

- **Node.js 20+**
- **MongoDB** local (`mongodb://127.0.0.1:27017`) ou uma URI do Atlas
- Chave da **OpenRouter** e/ou do **Google AI Studio**

### 1. Backend

```bash
git clone https://github.com/<seu-usuario>/e-book-gen.git
cd e-book-gen/backend

npm install
cp .env.example .env
# edite .env com JWT_SECRET, DBURI e as chaves de IA

npm run db:init
npm start
```

API em `http://localhost:3000` · health check em `GET /health`.

### 2. Frontend

```bash
cd ../frontend
npm install
npm run dev
```

Aplicação em `http://localhost:5173`. O cliente aponta para `http://localhost:3000` em `frontend/src/helper.js`.

### 3. Verifique a IA (opcional)

```bash
cd ../backend
npm run ai:check
```

O comando mostra provedor, modelo, fallbacks, endpoint, status da chave e faz uma chamada real — inclusive exibindo a troca de provedor quando necessário.

---

## Variáveis de ambiente

Arquivo: `backend/.env` (use `.env.example` como base).

| Variável | Obrigatória | Padrão | Descrição |
|---|---|---|---|
| `PORT` | Não | `3000` | Porta da API. |
| `DBURI` | Sim | `mongodb://127.0.0.1:27017/EbookFlow` | URI do MongoDB. |
| `JWT_SECRET` | Sim | — | Segredo de assinatura do JWT. |
| `JWT_EXPIRES_IN` | Não | `7d` | Expiração do token. |
| `AI_PROVIDER` | Não | `openrouter` | Provedor principal (`openrouter` ou `gemini`). |
| `OPEN_ROUTER_API_KEY` | Sim* | — | Chave da OpenRouter. |
| `OPEN_ROUTER_BASE_URL` | Não | `https://openrouter.ai/api/v1` | Endpoint OpenAI-compatible. |
| `OPEN_ROUTER_MODEL` | Não | `stealth/tinsel-alpha` | Modelo principal. |
| `OPEN_ROUTER_FALLBACK_MODELS` | Não | `nvidia/nemotron-3-ultra-550b-a55b:free` | Fallbacks no mesmo provedor (vírgula). |
| `OPEN_ROUTER_REASONING_EFFORT` | Não | `low` | `low`, `medium` ou `high`. |
| `AI_FALLBACK_PROVIDER` | Não | `gemini` | Provedor acionado quando o principal falha. |
| `GEMINI_API_KEY` | Sim* | — | Chave do Google AI Studio. |
| `GEMINI_MODEL` | Não | `gemini-3.8-flash` | Modelo Gemini principal. |
| `GEMINI_FALLBACK_MODELS` | Não | `gemini-3.5-flash-lite` | Fallback de modelo no Gemini. |
| `GEMINI_REASONING_EFFORT` | Não | `low` | Nível de raciocínio do Gemini. |
| `AI_TIMEOUT_MS` | Não | `180000` | Timeout por chamada de IA. |
| `AI_MAX_RETRIES` | Não | `2` | Tentativas por modelo. |
| `GENERATION_RATE_LIMIT_MAX` | Não | `5` | Gerações permitidas por janela. |
| `GENERATION_RATE_LIMIT_WINDOW_MS` | Não | `900000` | Janela do rate limit (15 min). |

\* Pelo menos uma das chaves de IA é necessária. As variáveis `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_APP_NAME`, `AI_SITE_URL` e `AI_REASONING` funcionam como overrides avançados.

---

## Scripts

### Backend

| Comando | O que faz |
|---|---|
| `npm start` | Sobe a API com o bootstrap do Express. |
| `npm run db:init` | Cria coleções e sincroniza índices. |
| `npm test` | Executa os 93 testes com `node:test`. |
| `npm run ai:check` | Diagnostica provedor, chave, fallbacks e conectividade real. |

### Frontend

| Comando | O que faz |
|---|---|
| `npm run dev` | Dev server com HMR. |
| `npm run build` | Build de produção. |
| `npm run preview` | Serve o build localmente. |
| `npm test` | Executa os 39 testes de libs e validações. |
| `npm run lint` | Oxlint em todo o projeto. |
| `npm run typecheck` | `tsc --noEmit` com `strict`. |

---

## Testes

| Camada | Testes | Cobertura de comportamento |
|---|---:|---|
| Backend | 93 | Auth, rate limit, repositório, rotas de e-books, geração, prompts, parser de outline, provider, fallback, cooldown, timeouts e erros HTTP. |
| Frontend | 39 | Validação de formulários, cliente de geração, tradução de erros, sessão e biblioteca. |
| **Total** | **132** | Todos passando. |

```bash
# backend
cd backend && npm test

# frontend
cd frontend && npm test && npm run lint && npm run typecheck && npm run build
```

A estratégia usa **dependências injetáveis** (`createAuthMiddleware`, `createRateLimiter`, `createEbooksRouter`, `sendPrompt`) para testar regras de negócio sem subir servidor ou chamar a IA real.

---

## Decisões de engenharia

1. **Adapter agnóstico de provedor.** OpenRouter e Gemini expõem endpoints OpenAI-compatible, então o mesmo cliente HTTP atende ambos. Trocar modelo ou provedor é uma mudança de ambiente, não de código.
2. **Fallback em cascata.** Modelo → modelo → provedor → modelo econômico. Cada alvo carrega sua própria chave, base URL, timeout e configuração de reasoning.
3. **Cooldown de cotas.** Quando um modelo esgota a cota diária, ele entra em cooldown em memória. Sem isso, cada chamada pagaria dezenas de segundos no 429 do provedor.
4. **Isolamento por consulta.** O repositório já filtra por `user` na query; não há risco de buscar tudo e filtrar depois.
5. **Cancelamento de ponta a ponta.** O `AbortController` do navegador chega ao `fetch` do provedor, liberando recursos e evitando geração órfã.
6. **Preview seguro.** HTML gerado por IA é conteúdo não confiável: sempre renderizado em iframe com sandbox e sem acesso ao `opener`.
7. **Geração sequencial.** O outline completo acompanha cada capítulo, preservando coerência. O custo é latência; o benefício é qualidade editorial.
8. **Contratos de erro explícitos.** Códigos como `AI_RATE_LIMITED` e `AI_INCOMPLETE` são traduzidos para mensagens de produto no frontend, em vez de vazar stack traces.
9. **Testes sem infraestrutura pesada.** `node:test` + injeção de dependências mantêm a suíte rápida e determinística.

---

## Roadmap

- [ ] Rate limit distribuído com Redis para múltiplas instâncias.
- [ ] Geração em background com job queue e progresso real via SSE/WebSocket.
- [ ] Editor de conteúdo com revisão por seção.
- [ ] Exportação nativa em PDF e EPUB.
- [ ] Upload de capa e biblioteca de imagens.
- [ ] OAuth (Google/GitHub) e recuperação de senha.
- [ ] Quotas por plano e billing.
- [ ] Docker Compose + pipeline de CI.
- [ ] Testes E2E com Playwright.
- [ ] Code splitting adicional para o bundle principal (>500 kB) e análise de performance.
- [ ] Allowlist de CORS e headers de segurança em produção.

---

## Licença

Projeto de portfólio desenvolvido para estudo e demonstração. O código está disponível para consulta; entre em contato antes de reutilizá-lo em produção.

---

<div align="center">
  <sub>Feito com React, Node.js, MongoDB e uma boa dose de resiliência.</sub>
</div>
