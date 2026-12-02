# Roteiro — Desafio Técnico Valor Software

Monorepo **NX** com micro-frontends (**Vite + React + Module Federation + Zephyr**),
BFF em **NestJS rodando como Lambda**, infra emulada com **Floci** e provisionada com
**OpenTofu**. Stack escolhida para bater com os *requireds* da vaga.

> **Domínio de exemplo:** mini-painel de deploys (lista de deploys + upload de assets para S3).
> Escolhido por conversar com o produto do cliente (plataforma de deploy/gestão de apps).
>
> **Atualização:** o domínio passou a ser uma versão reduzida do Mocha Habits. Ver
> [PLANO-MOCHA.md](PLANO-MOCHA.md), que aplica este roteiro a ele.

---

## 0. Mapa dos requisitos da vaga → onde aparecem no projeto

| Requisito da vaga | Onde é demonstrado |
|---|---|
| TypeScript / Node.js em produção | BFF Nest + libs, tudo TS strict |
| BFF / API layer para frontend | `apps/bff` (Nest) atrás do API Gateway |
| AWS serverless (Lambda, API GW, S3, CloudWatch) | Floci + handler Lambda + OpenTofu |
| Infra as code (Terraform/OpenTofu) | `infra/` em OpenTofu apontando p/ Floci |
| Monorepo (NX) | raiz NX com `apps/` e `libs/` |
| Publicar libs (semver, changelog) | `libs/ui` com Changesets |
| React + bundlers modernos | shell + remotes em Vite |
| CI/CD | GitHub Actions (lint, typecheck, test, build) |
| **Bônus** Module Federation | shell ↔ remotes |
| **Bônus** Fastly / CDN / edge | Zephyr publica nos edges (citar no README) |
| **Bônus** AI dev tools | registrar uso no `docs/ai-workflow.md` |

---

## 1. Pré-requisitos locais

- Node 20+ (o Zephyr exige 18+)
- pnpm (recomendado para monorepo) ou npm
- Docker + Docker Compose v2
- Conta gratuita no Zephyr Cloud + extensão Chrome "Zephyr Mission Control"
- Git com `origin` configurado (o deploy do Zephyr exige repo com branch, commit e remote)

---

## 2. Ordem de construção (incremental, cada passo roda antes do próximo)

A ideia é ter **algo funcionando a cada etapa**, nunca um big bang no final.

### Etapa 1 — Monorepo NX + frontends locais (sem Zephyr, sem AWS)
1. `npx create-nx-workspace@latest valor-challenge --preset=ts`
2. Criar os apps React com Vite:
   - `apps/shell` (host)
   - `apps/deployments` (remote)
3. Configurar Module Federation **manual** no `vite.config.ts` de cada um
   (`@module-federation/vite`), SEM Zephyr ainda, usando URLs `localhost`.
4. Shell carrega um componente do remote via `React.lazy` + `Suspense` + ErrorBoundary.
5. ✅ *Checkpoint:* `shell` (porta 3000) renderiza algo vindo de `deployments` (porta 3001).

### Etapa 2 — Tailwind + react-query
1. Tailwind em ambos via preset compartilhado em `libs/tailwind-preset`.
   - Definir estratégia anti-colisão de CSS (prefixo OU escopo por remote).
2. react-query no shell. **Decisão a documentar:** `QueryClient` compartilhado como
   `singleton` no `shared` do MF, ou um por remote. (Recomendo singleton + documentar.)
3. ✅ *Checkpoint:* remote faz um fetch mockado e mostra lista com estados de loading/erro.

### Etapa 3 — BFF NestJS rodando como servidor HTTP (ainda sem Lambda)
1. `apps/bff` com Nest. Endpoints:
   - `GET /deployments` → lista (mock em memória por enquanto)
   - `POST /assets/presign` → gera URL pré-assinada do S3 (stub por enquanto)
2. Dois entrypoints:
   - `main.ts` → `NestFactory` + `listen()` para dev/Docker
   - `lambda.ts` → handler via `@codegenie/serverless-express` (ou `aws-serverless-express`)
3. CORS liberado para as origens dos frontends.
4. Frontend passa a consumir `VITE_API_URL` (configurável — importante para o deploy Zephyr).
5. ✅ *Checkpoint:* `deployments` lista dados vindos do Nest local (porta 3333).

### Etapa 4 — Floci (AWS local) + S3 + Lambda + API Gateway v2
1. `docker-compose.yml` sobe o Floci na porta 4566.
   - Lambda do Floci usa Docker real → montar `/var/run/docker.sock` no container.
2. SDK da AWS no Nest apontando para o Floci:
   - `endpoint: http://localhost:4566`, credenciais dummy (`test`/`test`),
     `forcePathStyle: true` no cliente S3.
3. Implementar de verdade:
   - `POST /assets/presign` → `getSignedUrl` do S3 (bucket no Floci)
   - upload direto do browser para o S3 via URL pré-assinada
4. `GET /deployments` pode ler/gravar metadados no S3 (ou DynamoDB, se quiser esticar).
5. ✅ *Checkpoint:* upload no front cai no bucket S3 do Floci; `aws --endpoint-url` confirma.

### Etapa 5 — OpenTofu provisiona a infra no Floci
1. `infra/` com provider AWS apontando para o Floci (endpoints custom + `skip_*` flags).
2. Recursos como código:
   - `aws_s3_bucket`
   - `aws_lambda_function` (empacota o `apps/bff` buildado)
   - `aws_apigatewayv2_api` + `integration` (Lambda proxy) + `route` + `stage`
3. Output: a URL do API Gateway v2 (que o frontend passa a consumir).
4. ✅ *Checkpoint:* `tofu apply` cria tudo no Floci; requisição na URL do API GW chega no Nest.

### Etapa 6 — Zephyr liga os frontends à nuvem
1. Trocar o plugin MF manual por `withZephyr({ mfConfig })` no `vite.config.ts` de shell e remote.
2. `zephyr:dependencies` no `package.json` do shell: `{ "deployments": "deployments@latest" }`.
3. Primeiro build do remote (abre o browser para login na 1ª vez).
4. Criar a tag `latest` no dashboard (Branch `main`, Target Web, destravada).
5. Build do shell → conferir no log `Resolved remotes:` com a URL real.
6. ✅ *Checkpoint:* shell publicado no Zephyr carrega o remote publicado. Demonstrar
   **nova versão do remote → shell atualiza sem rebuild → rollback pela tag**.

### Etapa 7 — libs/ui versionada
1. `libs/ui` com Button, Card, StatusBadge (consumidos por shell e remotes).
2. Changesets configurado (semver + changelog + backward compat).
3. ✅ *Checkpoint:* `changeset version` bumpa e gera changelog.

### Etapa 8 — CI
1. GitHub Actions: `pnpm install`, lint, typecheck, test, build.
   - **Sem** credenciais Zephyr no CI (deploy é manual, documentar por quê).
2. `nx affected` para rodar só o que mudou.
3. ✅ *Checkpoint:* PR verde.

---

## 3. Estrutura de pastas alvo

Separação clara **backend / frontend** no topo. O frontend é um pequeno workspace
(pnpm workspaces) com o shell, os remotes e o código compartilhado. Cada app do front
segue um layout estilo Next: pasta `pages/` com rotas aninhadas, mais `components/`,
`hooks/` e `utils/`.

```
valor-challenge/
├── backend/
│   ├── src/
│   │   ├── main.ts            # entrypoint HTTP (dev/Docker)
│   │   ├── lambda.ts          # handler Lambda (serverless-express)
│   │   ├── modules/
│   │   │   ├── deployments/   # controller + service
│   │   │   └── assets/        # presign S3
│   │   ├── common/            # filters, interceptors, guards
│   │   └── config/            # clients AWS (endpoint Floci)
│   ├── infra/                 # OpenTofu (S3, Lambda, API Gateway v2)
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── shell/                 # host (Vite + React + MF + Zephyr)
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── home/
│   │   │   │   │   ├── page.tsx       # a página
│   │   │   │   │   ├── components/    # componentes só desta página
│   │   │   │   │   └── hooks/         # hooks só desta página
│   │   │   │   └── deployments/
│   │   │   │       ├── page.tsx
│   │   │   │       ├── components/
│   │   │   │       └── hooks/
│   │   │   ├── components/    # componentes globais do app
│   │   │   ├── hooks/         # hooks globais do app
│   │   │   ├── utils/         # helpers globais
│   │   │   ├── lib/           # queryClient, apiClient (VITE_API_URL)
│   │   │   └── main.tsx       # monta o router
│   │   └── vite.config.ts     # ModuleFederation (host) + withZephyr
│   │
│   ├── deployments/           # remote (mesma estrutura interna)
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   └── list/
│   │   │   │       ├── page.tsx
│   │   │   │       ├── components/
│   │   │   │       └── hooks/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── utils/
│   │   └── vite.config.ts     # ModuleFederation (expose) + withZephyr
│   │
│   ├── shared/                # libs compartilhadas entre shell e remotes
│   │   ├── ui/                # componentes (Changesets: semver + changelog)
│   │   ├── tailwind-preset/   # preset Tailwind compartilhado
│   │   └── api-types/         # contratos TS front ↔ backend
│   └── pnpm-workspace.yaml
│
├── docker-compose.yml         # Floci (AWS local)
├── docs/
│   ├── decisions.md           # ADRs / trade-offs
│   ├── ai-workflow.md         # uso de ferramentas de IA
│   └── runbook.md             # como rodar, deployar, fazer rollback
└── README.md
```

**Convenção de páginas (co-location).** Cada página é uma pasta dentro de `pages/` com
seu `page.tsx` e as pastas `components/` e `hooks/` que só ela usa — tudo que pertence
àquela página fica junto dela. O que é usado por mais de uma página sobe para o
`components/`, `hooks/` ou `utils/` globais na raiz de `src/`. As rotas são declaradas
à mão com react-router no `main.tsx` (sem plugin de roteamento por arquivos). Sem
`_layout.tsx` e sem rotas dinâmicas.

**Nota sobre NX.** A vaga cita NX como *preferido* (não obrigatório). Esta estrutura usa
pnpm workspaces por ser mais enxuta e deixar o split backend/frontend explícito. Se quiser
pontuar o bônus de NX, dá para envelopar o `frontend/` num workspace NX sem mudar o layout
das pastas — vale uma linha no `decisions.md` justificando a escolha.

---

## 4. API Gateway v2 (HTTP API) — por que e como

- **v2 / HTTP API**: mais simples, mais barato e menor latência; feito para o padrão
  **Lambda proxy**. É o encaixe certo para um BFF em Lambda.
- **v1 / REST API**: mais recursos (API keys, usage plans, request validation, caching),
  mais caro e verboso. Só se o desafio pedir algo que o v2 não cobre.
- No Floci, o v2 suporta rotas, integrações, JWT authorizers e stages.
- Para trocar para REST depois: `aws_api_gateway_rest_api` + `resource` + `method` +
  `integration` no OpenTofu (mais blocos).

---

## 5. Pontos de atenção (registrar no README — contam pontos)

1. **Front na nuvem, BFF local.** O Zephyr publica os frontends em URL pública, mas o BFF
   só existe no Floci da sua máquina. O preview Zephyr não terá API a menos que o avaliador
   rode o Floci. **Solução:** `VITE_API_URL` configurável + modo mock quando a API não responde.
2. **Lambda no Floci = Docker de verdade.** Precisa do socket do Docker montado. Testar cedo.
3. **S3 local exige `forcePathStyle: true`** no cliente do SDK.
4. **Cold start do Nest em Lambda.** Nest é pesado para Lambda; citar o trade-off
   (e a alternativa de um handler mais enxuto) mostra maturidade.
5. **Colisão de CSS entre micro-frontends** com Tailwind — estratégia explícita.
6. **`remote@latest` vs versão fixa** no Zephyr: `*` pode resolver só no build do host;
   a tag `latest` é o caminho para o host seguir novas versões.
7. **Floci é novo** (repo de fev/2026). Reservar tempo para incompatibilidades e
   manter um log de problemas encontrados.

---

## 6. Escopo por prioridade (se o tempo apertar)

| Prioridade | Entrega |
|---|---|
| **Essencial** | NX + shell + 1 remote no Zephyr + BFF Nest como Lambda no Floci + S3 + Compose + README |
| **Forte** | 2º remote + OpenTofu + CI + demo de rollback no Zephyr |
| **Extra** | `libs/ui` com Changesets + logs estruturados no CloudWatch + testes de contrato do BFF |

---

## 7. Roteiro da demo / vídeo (se pedirem)

1. `docker compose up` → Floci de pé.
2. `tofu apply` → infra criada (mostrar a URL do API Gateway v2).
3. App rodando: listar deploys + upload de asset (mostrar o objeto no S3 via CLI).
4. Publicar nova versão do remote no Zephyr → shell atualiza **sem rebuild**.
5. Rollback pela tag no dashboard.
6. Fechar com 2 min de trade-offs (o que faria diferente com mais tempo).
