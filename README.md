# mocha-habits-zephyr-demo

Uma versão reduzida do Mocha Habits (Início, Metas, Desempenho e Configurações) montada com
micro-frontends (Vite + React + Module Federation + Zephyr), BFF NestJS como Lambda e infra
emulada com Floci. O plano está em [docs/PLANO-MOCHA.md](docs/PLANO-MOCHA.md).

**Estado:** Etapa 1. O shell e os dois remotes conversam por Module Federation em
`localhost`; os dados ainda são fixos no código.

## Rodar

Requer Node 22+ e pnpm.

```sh
pnpm install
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

## Comandos

| Comando | O que faz |
|---|---|
| `pnpm dev` | Os três apps em modo dev |
| `pnpm build` / `pnpm preview` | Build de produção e servidor do build |
| `pnpm typecheck` | TypeScript em todos os apps |
| `pnpm lint` | oxlint em todos os apps |

Todos rodam via NX (`nx run-many`), com cache para build, typecheck e lint.
