# mocha-habits-zephyr-demo

Uma versão reduzida do Mocha Habits (Início, Metas, Desempenho e Configurações) montada com
micro-frontends (Vite + React + Module Federation + Zephyr) e um BFF NestJS. O plano está em
[docs/PLANO-MOCHA.md](docs/PLANO-MOCHA.md).

**Estado:** o shell e os dois remotes conversam por Module Federation e publicam no Zephyr
Cloud (`pnpm deploy:zephyr`). A API é NestJS + PostgreSQL: em Docker localmente e no Render
(com banco no Neon) para os frontends publicados. Lambda, Floci e OpenTofu ficam para depois.

## Rodar

Requer Node 22+, pnpm e Docker.

```sh
pnpm install
pnpm dev:api      # Postgres, migrations, seed e API em :3333
pnpm dev          # shell :3000, goals :3001, performance :3002
```

Abra http://localhost:3000. Para testar o build de produção: `pnpm build && pnpm preview`
(mesmas portas).

| App | Porta | O que expõe |
|---|---|---|
| `frontend/shell` | 3000 | Host: layout, navegação, Configurações |
| `frontend/goals` | 3001 | `goals/HomePage`, `goals/GoalsPage` |
| `frontend/performance` | 3002 | `performance/PerformancePage` |

Cada remote também roda sozinho na sua porta, sem o shell. O shell lê o endereço de cada
remote de `GOALS_REMOTE_URL` e `PERFORMANCE_REMOTE_URL`, com `localhost` como padrão.
Se um remote estiver fora do ar, só a página dele mostra o erro: o resto do app continua.

## Login

Igual ao do Mocha Habits:

- **Telas:** entrar e criar conta (abas na mesma página), confirmação do e-mail com um código
  de 6 dígitos, "esqueci a senha" e redefinição por link. A navegação lateral tem "Sair".
- **Backend:** o módulo `auth` do Mocha. Senha com scrypt, sessões no banco, códigos e links
  guardados com hash, limite de 10 tentativas por minuto nas rotas de login e um guard global
  (só `/auth/*` e `/health` são públicas). Cada pessoa vê só os próprios dados.
- **Conta de demonstração:** `guest@mocha.demo` / `mocha-demo` (`DEMO_PASSWORD`), com os
  dados do seed. A tela de login mostra essa conta.

A diferença do Mocha está no transporte da sessão. O Mocha usa um cookie httpOnly
`SameSite=Lax`, que funciona porque o front e a API estão no mesmo domínio. Aqui eles estão em
domínios diferentes (Zephyr e Render), onde esse cookie não é enviado. Então o login responde
`{ user, token }`, e o app guarda o token e o envia como `Authorization: Bearer`.

Os e-mails saem pelo Brevo (`MAIL_TRANSPORT=brevo`) ou aparecem no log da API (`log`, padrão
local, como no Mocha). Com `log`, o código de confirmação e o link de redefinição aparecem no
`docker compose logs api`.

## Deploy no Zephyr

```sh
pnpm deploy:zephyr
```

Isso publica `goals` e `performance` primeiro e o `shell` depois (dependência declarada no
NX), cada um com `vite build --mode zephyr`. Só esse modo liga o `withZephyr()`: o
`pnpm build` comum não faz login nem publica, então o CI não precisa de credenciais.

Na primeira vez:

1. O repositório precisa de branch, commit e `origin`: o Zephyr tira deles a organização e o
   projeto. O nome de cada app vem do `zephyr.config.ts` dele (`shell`, `goals`,
   `performance`).
2. Faça o login uma vez fora do NX: `cd frontend/goals && pnpm run deploy`. O Zephyr só abre
   o login no navegador quando o `stdin` é um terminal, e as tarefas do NX não têm um. Por
   isso o `pnpm deploy:zephyr` sem login falha com `ZE10018`. O token fica salvo na máquina, e
   os próximos deploys pelo NX usam ele. Em CI, use `ZE_SECRET_TOKEN`.
3. No dashboard, crie uma tag para `goals` e para `performance` (aqui, `web_latest_mochancodes`:
   target web, versão mais recente). O shell resolve os remotes por essa tag
   (`REMOTES_TAG` em `frontend/shell/zephyr.config.ts`).
4. Rode `pnpm deploy:zephyr` de novo. O log do shell mostra os remotes resolvidos.

**Nova versão sem rebuild do shell:** publique só o remote
(`pnpm nx run @mocha-demo/goals:deploy`). Quando a tag aponta para a versão nova,
o shell publicado passa a carregá-la. Ele lê o `zephyr-manifest.json` em tempo de execução.
O rollback é mover a tag de volta no dashboard.

**API:** os frontends publicados chamam a API no Render, em
`https://mocha-demo-api.onrender.com/api` (abaixo). Precisa ser HTTPS: o edge do Zephyr manda
`connect-src 'self' https: wss:`, então `http://localhost` é bloqueado. Para outra API, defina
`VITE_API_URL` no deploy.

## Deploy da API no Render

O [render.yaml](render.yaml) é um Blueprint com um serviço, `mocha-demo-api`. É o Dockerfile da
API, no plano free, região Virginia, com health check em `/api/health/live`. O banco fica no
[Neon](https://neon.tech). É o mesmo modelo do `mocha-habits-system`, sem o site estático, porque
os frontends estão no Zephyr.

1. **Banco:** crie um banco no Neon e copie a connection string **direta** (não a do pooler),
   com `?sslmode=verify-full` no final.
2. **Blueprint:** no Render, vá em New → Blueprint, escolha este repositório e cole a
   `DATABASE_URL` quando ele pedir.
3. **Token do build:** em Environment → Secret Files, crie um arquivo `node_auth_token` com um
   token clássico do GitHub que tenha só `read:packages`. O lockfile do workspace lista o
   design system privado, e o `pnpm install` do Dockerfile precisa ler esse pacote. O token entra
   como secret do BuildKit e não fica em nenhuma camada da imagem. Se o primeiro deploy rodar
   antes de você criar o arquivo, ele falha; crie o arquivo e faça Manual Deploy.
4. No primeiro boot, a API aplica as migrations (`RUN_MIGRATIONS`) e preenche o usuário de
   demonstração (`RUN_SEED`). As duas etapas são idempotentes, então os deploys seguintes não
   duplicam nada.
5. Confira com `curl https://mocha-demo-api.onrender.com/api/health`, que também consulta o
   banco. Se o Render der outro endereço ao serviço, publique os frontends com
   `VITE_API_URL=https://<endereço>/api pnpm deploy:zephyr`.

**Login e e-mails** (variáveis no serviço, em Environment). Configure **antes** do push que
traz o login: com `MAIL_TRANSPORT=brevo`, a API não sobe sem `BREVO_API_KEY` e `MAIL_FROM`.

| Variável | Valor |
|---|---|
| `BREVO_API_KEY` | Chave de API do Brevo (SMTP & API → API Keys) |
| `MAIL_FROM` | Remetente verificado no Brevo (Senders) |
| `APP_URL` | Endereço do shell no Zephyr, onde os links de redefinição abrem |
| `TRUST_PROXY` | `1` (já no `render.yaml`) |

No primeiro boot, a migration `0002_auth` cria as tabelas de sessão e de códigos. As contas
que já existiam ficam verificadas e sem senha utilizável, e o seed dá à conta de demonstração a
senha `DEMO_PASSWORD`.

No plano free, o serviço dorme depois de uns 15 minutos sem requisições. A primeira chamada
depois disso espera o boot, entre 10 e 50 segundos.

## Testes

```sh
pnpm test                 # todos os testes, via NX (backend: só unidade)
pnpm test:coverage        # todos com cobertura + relatório HTML em coverage/index.html
pnpm test:coverage --open # idem, e abre o relatório no navegador
```

| Tipo | Ferramentas | Onde | O que cobre |
|---|---|---|---|
| Páginas (integração) | Jest + React Testing Library + nock | `goals`, `performance`, `shell` | Cada página com respostas reais gravadas da API: lista, filtros, check-in, criação e edição de meta, ano do gráfico, insígnia, escudos, Configurações, tour |
| Componentes | Jest + React Testing Library | `shared/ui`, `shared/state` | Componentes do app, tema (Context sobre o `useTheme` do design system), onboarding |
| Integração HTTP | Jest + nock | `shared/api-client` | `api()`, hooks do React Query e cache compartilhado contra uma API simulada |
| Unidade | Jest / Vitest | `shared/messages`, `backend` | Textos, plurais e formatação; datas, pontuação, objetivos, validação |
| E2E da API | Vitest + supertest + Postgres | `backend/test` | A API inteira por HTTP: metas, check-ins, perfis, escudos, insígnias, CORS |

**Relatório de cobertura.** `scripts/coverage.mjs` roda a cobertura de cada projeto numa pasta
própria (`coverage/<projeto>/index.html`) e gera `coverage/index.html` com o resumo e os links.
Ele sobe o Postgres do docker compose para os e2e do backend; sem Docker, o backend roda só os
testes de unidade, e o relatório diz isso.

**E2E do backend.** Rodam quando `E2E_DATABASE_URL` aponta para um servidor Postgres
(`pnpm --filter @mocha-demo/backend test:e2e`). Cada execução cria um banco descartável,
aplica as migrations, roda o seed e apaga o banco no fim. O app se recusa a subir se não
estiver nesse banco, então o banco da demo nunca é tocado.

**Como o front é testado.** O Jest roda em modo ESM nativo (`--experimental-vm-modules`),
porque o design system é só ESM. O ambiente é jsdom com o `fetch` do Node, e o nock intercepta
as chamadas. A configuração comum fica em `frontend/jest/`. Os helpers ficam no pacote
`@mocha-demo/testing`:

- `setupPageTests()`: sem rede real, com o relógio parado no momento da gravação.
- `renderPage()`: renderiza a página com os providers do shell.
- `nock`: uma única cópia para todos os testes.
- `fixtures`: as respostas gravadas.

Os testes importam `jest` de `@jest/globals`, e o fuso fica fixo em `America/Sao_Paulo`.

**Regravar as fixtures** (`frontend/shared/testing/src/fixtures.json`): suba a API num banco
novo com `RUN_MIGRATIONS=true RUN_SEED=true` e salve as respostas de `GET /me`, `/goals`,
`/goals?includeArchived=true`, `/profiles/:id?view=home`, `/profiles/:id` e `/badges`, com
`capturedAt` = a hora da gravação.

## Comandos

| Comando | O que faz |
|---|---|
| `pnpm dev` | Os três apps em modo dev |
| `pnpm dev:api` | API e banco em Docker |
| `pnpm build` / `pnpm preview` | Build de produção e servidor do build |
| `pnpm deploy:zephyr` | Build e deploy dos três apps no Zephyr |
| `pnpm typecheck` | TypeScript em todos os apps |
| `pnpm lint` | oxlint em todos os apps |
| `pnpm test` | Todos os testes: Jest no front, Vitest no backend |

Todos rodam via NX (`nx run-many`), com cache para build, typecheck, lint e test. O deploy
nunca usa cache.
