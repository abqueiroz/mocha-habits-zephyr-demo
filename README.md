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

No plano free, o serviço dorme depois de uns 15 minutos sem requisições. A primeira chamada
depois disso espera o boot, entre 10 e 50 segundos.

## Comandos

| Comando | O que faz |
|---|---|
| `pnpm dev` | Os três apps em modo dev |
| `pnpm dev:api` | API e banco em Docker |
| `pnpm build` / `pnpm preview` | Build de produção e servidor do build |
| `pnpm deploy:zephyr` | Build e deploy dos três apps no Zephyr |
| `pnpm typecheck` | TypeScript em todos os apps |
| `pnpm lint` | oxlint em todos os apps |
| `pnpm test` | Testes |

Todos rodam via NX (`nx run-many`), com cache para build, typecheck, lint e test. O deploy
nunca usa cache.
