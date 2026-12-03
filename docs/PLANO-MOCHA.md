# Plano — Mocha Habits no formato do desafio

Este plano aplica o [ROTEIRO-DESAFIO.md](ROTEIRO-DESAFIO.md) a um domínio real: uma versão
reduzida do **Mocha Habits** (`../mocha-habits-system`). Ele substitui o "mini-painel de
deploys" do roteiro. A arquitetura continua a mesma: micro-frontends com Module Federation e
Zephyr, BFF NestJS como Lambda, Floci e OpenTofu. Entram também **Jotai** (estado do cliente) e
**Zod** (validação).

> **Fase atual: só Docker.** Por decisão de 2026-12-02, a API roda primeiro como um servidor
> NestJS comum em Docker (`docker compose`: Postgres, migrations, seed e API), sem Floci,
> Lambda, OpenTofu nem Zephyr. Entram nesta fase as Etapas 1, 2, 3, 7 e 8. O upload de foto
> (S3) sai até o Floci voltar. As Etapas 4 a 6 continuam descritas abaixo e ficam para depois.
>
> **2026-12-03:** a Etapa 6 (Zephyr) foi antecipada. Os três apps publicam com
> `pnpm deploy:zephyr`, e os frontends publicados chamam a API do Docker local (ver README).

---

## 1. Recorte do produto

| Tela | O que entra | O que fica de fora (existe no Mocha) |
|---|---|---|
| **Início** | Metas de hoje (pendentes e concluídas), check-in com um toque, nota rápida, medidor de bônus do dia, pontos e sequência | Escudos, badges, bônus de login, metas perdidas ontem, tour de onboarding |
| **Metas** | Lista com filtros (período, status, arquivadas), criar e editar (título, descrição, período, alvo, datas, visibilidade), arquivar, restaurar, excluir, check-in e desfazer | Templates rápidos, histórico dia a dia, metas de desafio |
| **Desempenho** | Gráfico de contribuição dos últimos 12 meses ou de um ano, toque no dia mostra metas e notas, totais, consistência por dia da semana, recordes de sequência | Gráficos de evolução, perfil público |
| **Configurações** | Nome, fuso horário, **foto de perfil (upload para o S3)**, tema claro/escuro/sistema, idioma pt-BR/en-US | Senha, exclusão de conta, e-mail |

**Regras do domínio que vêm do Mocha sem mudança** (funções puras, copiadas com os testes):

- Pontuação: 10 por check-in, mais um bônus diário de +5/+15/+40/+80 para 2/3/5/8 metas no
  dia. Calculada na leitura, nunca gravada (`backend/src/common/scoring.ts`).
- Sequência: dias seguidos com pelo menos um check-in; só quebra após um dia inteiro sem
  nenhum (`computeStreaks`).
- Datas: colunas como `YYYY-MM-DD` e "hoje" sempre no fuso do usuário (`common/dates.ts`).
- Um check-in por meta por dia; pode ser desfeito no mesmo dia.
- A API não envia frases, só chaves de i18n.

**Metas com objetivo** (ex.: 200 páginas a 10 por dia, `goals/objective.ts`) ficam como
**Extra**: são a parte mais pesada da tela de Metas (diálogo de progresso parcial) e não
mostram nada novo da arquitetura.

---

## 2. Decisões

| # | Decisão | Por quê |
|---|---|---|
| D1 | **PostgreSQL**: RDS Postgres no Floci; na AWS real, **Aurora Serverless v2 (PostgreSQL) + RDS Proxy** | Os dados são relacionais (usuário → metas → check-ins, filtros e agregações por período) e o Mocha já tem o schema Drizzle, as migrations e as consultas. O Floci emula RDS com containers reais de Postgres (`postgres:16-alpine`), mas Aurora PostgreSQL não aparece confirmado na documentação dele: a Etapa 4 começa testando se `aws_rds_cluster` com `aurora-postgresql` funciona no Floci; se não, fica `aws_db_instance` com engine `postgres` localmente. O código não muda entre os dois: o Drizzle só lê a `DATABASE_URL`. Na Lambda, um pool com **1 conexão** por container; na nuvem, o RDS Proxy absorve a multiplicação de containers. Foi considerado DynamoDB (par clássico de Lambda); descartado porque exigiria reescrever toda a camada de dados sem ganho para este recorte. |
| D2 | **Sem autenticação: um usuário de demonstração** (`DEMO_USER_ID`, criado pelo seed) | Login, código por e-mail e sessão não mostram nada do que a vaga pede e dobrariam o escopo. Toda tabela já tem `user_id`, então adicionar auth depois é trocar de onde vem o id. |
| D3 | **Zod**, não Yup | O Mocha já usa Zod no backend. Um schema só, em `shared/api-types`, valida o corpo no BFF (`ZodValidationPipe`) e o formulário no front (`react-hook-form` + `zodResolver`), e gera os tipos com `z.infer`. Com Yup seriam dois lugares para manter os mesmos tipos. |
| D4 | **Jotai para estado do cliente, TanStack Query para estado do servidor** | Ver a seção 4. |
| D5 | **Design system do Mocha (`@mocha/design-system`) instalado como no Mocha**; `frontend/shared/ui` guarda só os componentes de app sobre ele (StatCard, PageHeader, FormDialog, DeleteDialog, PageState, SectionCard) | Mesmo pacote e alias do mocha-habits-system. Instalar exige `NODE_AUTH_TOKEN` (GitHub Packages): na máquina, uma linha no `~/.npmrc` do usuário (o pnpm 12 não lê variáveis em `.npmrc` do repositório); no build da API, um secret do BuildKit. CSS como no takeover-center-ui: bundle pré-compilado do DS primeiro, depois o Tailwind do app, tokens por `@reference`. |
| D6 | **Dois remotes**: `goals` (Início + Metas) e `performance` (Desempenho) | É o item "Forte" do roteiro (2º remote). Início e Metas compartilham os mesmos hooks e o mesmo check-in; Desempenho só lê. Configurações fica no shell, junto com tema e idioma, porque afeta o app inteiro. |
| D7 | **pnpm workspaces + NX por cima** | O roteiro pede NX na Etapa 1 e pnpm na estrutura de pastas. Os dois juntos dão o `nx affected` da Etapa 8 sem mudar o layout. |
| D8 | **Porta do Floci configurável: `FLOCI_PORT`, padrão 4566** | 4566 é o que o avaliador espera. Na máquina de trabalho a 4566 pode estar com o floci do appliance local-lite e a 4577 com o do takeover-center: use `FLOCI_PORT=4588`. O endereço é definido **num lugar só** (`scripts/floci-env.sh` e `backend/src/config/aws.ts`), lição do takeover-center: um script esquecido na porta antiga não dá erro, grava em outro Floci. |
| D9 | **Floci não guarda estado ao reiniciar** | Medido no takeover-center (S3 e SQS). O `tofu apply`, as migrations e o seed são idempotentes e fazem parte do `pnpm dev:infra`, não um passo único de setup. Vale medir na Etapa 4 se o container de RDS que o Floci cria sobrevive a um restart do Floci. |

---

## 3. Arquitetura

```
browser
   │
   ▼
shell (Zephyr) ──MF──► goals remote (Zephyr)        Início, Metas
   │           ──MF──► performance remote (Zephyr)  Desempenho
   │  Configurações, tema, idioma, layout (sidebar / tab bar)
   │
   │ VITE_API_URL
   ▼
API Gateway v2 (HTTP API) ──► Lambda (Nest BFF) ──► RDS Postgres  (usuário, metas, check-ins)
        └─────────────── Floci ──────────────────► S3            (fotos de perfil)
                                                   CloudWatch    (logs da Lambda)
```

### API do BFF

| Rota | Usada por |
|---|---|
| `GET /me`, `PATCH /me` (nome, fuso) | Configurações, shell |
| `POST /me/avatar/presign` → URL pré-assinada de `PutObject` | Configurações (upload direto do browser ao S3) |
| `GET /home` → metas de hoje, pontos, sequência, próximo bônus | Início |
| `GET /goals?status=&period=`, `POST /goals`, `PUT /goals/:id`, `POST /goals/:id/archive`, `POST /goals/:id/unarchive`, `DELETE /goals/:id` | Metas |
| `POST /goals/:id/check-in` (nota opcional), `DELETE /goals/:id/check-in` | Início, Metas |
| `GET /performance?year=` → dias do gráfico, totais, consistência, recordes | Desempenho |

### Modelo no Postgres (Drizzle, recorte do schema do Mocha)

| Tabela | Colunas | Origem no Mocha |
|---|---|---|
| `users` | `id`, `public_id`, `name`, `timezone`, `avatar_key` (chave no S3) | `schema/users.ts`, sem e-mail, senha, escudos e pontos gastos |
| `goals` | `id`, `user_id`, `title`, `description`, `period`, `target`, `start_date`, `end_date`, `visibility`, `archived_at` | `schema/goals.ts`, sem objetivo e desafio |
| `check_ins` | `goal_id`, `date` (`YYYY-MM-DD`), `note`; único em (`goal_id`, `date`) | `schema/goals.ts` |

As migrations ficam em `backend/drizzle/` (`drizzle-kit generate`) e rodam como um passo do
`pnpm dev:infra` e do deploy, não no boot da Lambda: aplicar migrations em cada cold start
multiplicaria o trabalho por container.

---

## 4. Estado no front: Jotai + TanStack Query

**TanStack Query** guarda o que vem do servidor (metas, home, desempenho, perfil), com as regras
de cache do Mocha: `staleTime` 30 s, `setQueryData` quando a resposta já é o novo estado.

**Jotai** guarda o que é só do cliente:

| Átomo | Onde | Observação |
|---|---|---|
| `themeAtom` | `shared/state` | `atomWithStorage('mocha-theme')`, `light \| dark \| system`. Um átomo derivado resolve `system` e aplica a classe `.dark`. |
| `languageAtom` | `shared/state` | `atomWithStorage('mocha-language')`. Troca o idioma do i18next. |
| `goalFiltersAtom` | remote `goals` | Filtros da tela de Metas, preservados ao trocar de tela. |
| `pendingCheckInsAtom` | remote `goals` | A rajada de toques do check-in (o Mocha envia uma requisição 800 ms após o último toque). |
| `selectedDayAtom`, `yearAtom` | remote `performance` | Dia aberto no gráfico e ano exibido. |

**Por que Jotai resolve um problema real aqui.** No Mocha o tema vive num React Context com o
aviso "`useTheme` keeps local state, so a single instance has to serve the app". Com Module
Federation, cada remote tem a própria árvore de imports. Os átomos ficam em `shared/state`, e
`jotai`, `shared/state`, `react`, `react-dom`, `@tanstack/react-query` e `i18next` entram como
`singleton` no `shared` do MF. Assim o shell e os remotes leem o **mesmo** átomo e o **mesmo**
`QueryClient`. Se o singleton falhar, o sintoma é silencioso: o remote mostra o tema padrão.
Por isso precisa de um teste que troca o tema no shell e confere a classe dentro de um remote.

---

## 5. Estrutura de pastas

Segue a seção 3 do roteiro, com os nomes do Mocha:

```
mocha-habits-zephyr-demo/
├── backend/
│   ├── src/
│   │   ├── main.ts / lambda.ts
│   │   ├── modules/{me,goals,home,performance}/
│   │   ├── domain/            # scoring, dates, streaks (copiados do Mocha, com testes)
│   │   ├── common/            # ZodValidationPipe, filtro de erros com chave i18n
│   │   ├── database/          # schema Drizzle, cliente (pool 1 na Lambda)
│   │   └── config/aws.ts      # endpoint do Floci, definido uma vez
│   ├── drizzle/               # migrations SQL
│   ├── infra/                 # OpenTofu: RDS Postgres, S3 (+ CORS), Lambda, API GW v2
│   └── scripts/seed.ts        # usuário de demo + metas e 90 dias de check-ins
├── frontend/
│   ├── shell/                 # layout, Configurações, providers
│   ├── goals/                 # pages/home, pages/goals
│   ├── performance/           # pages/performance
│   └── shared/
│       ├── ui/                # componentes de app sobre o DS (Changesets)
│       ├── api-types/         # schemas Zod + tipos inferidos (front e BFF)
│       ├── state/             # átomos Jotai compartilhados
│       └── i18n/              # setup i18next; cada app traz seus locales pt-BR/en-US
├── scripts/floci-env.sh
└── docker-compose.yml         # Floci
```

---

## 6. Etapas (mesma ordem do roteiro, com o conteúdo do Mocha)

| Etapa | Entrega | ✅ Checkpoint |
|---|---|---|
| 1 | NX + pnpm; shell, `goals` e `performance` com MF manual em `localhost` | Shell renderiza uma página de cada remote |
| 2 | Design system do Mocha + `shared/ui` + Jotai (tema e idioma) + i18n + TanStack Query com dados mockados | Trocar tema e idioma no shell muda os remotes; Início lista metas mockadas |
| 3 | BFF Nest com HTTP local; domínio copiado com testes; Drizzle contra um Postgres do compose; schemas Zod em `shared/api-types` | Início, Metas e Desempenho funcionando contra o Nest na 3333 |
| 4 | Floci no compose; teste de Aurora vs RDS Postgres no Floci; a `DATABASE_URL` passa a apontar para o RDS do Floci; upload de avatar com URL pré-assinada | Check-in grava no RDS do Floci; foto cai no bucket; `aws --endpoint-url` confirma |
| 5 | OpenTofu cria banco, bucket (com CORS para o upload do browser), Lambda e API GW v2 | `tofu apply` imprime a URL do API GW e o front passa a usá-la |
| 6 | Zephyr nos três apps | Nova versão do remote `goals` aparece sem rebuild do shell; rollback pela tag |
| 7 | Changesets em `shared/ui` | `changeset version` gera bump e changelog |
| 8 | GitHub Actions com `nx affected` | PR verde |

**Pontos de atenção além dos do roteiro**

- **CORS do bucket**: o upload pré-assinado sai do browser direto para o S3, então o bucket
  precisa de CORS para as origens do front. No Floci e na AWS.
- **Fuso do usuário na Lambda**: o "hoje" vem do fuso salvo no perfil, nunca do relógio da
  Lambda (que roda em UTC).
- **Cold start**: o Mocha já mediu isso (53 s → 8 s com bundle rolldown numa CPU de 0,1). Vale
  empacotar a Lambda como bundle também e citar o número no README.
