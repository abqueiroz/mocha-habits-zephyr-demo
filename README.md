# mocha-habits-zephyr-demo

A cut-down version of **Mocha Habits**, a habit tracker, rebuilt as micro-frontends with
Module Federation on Zephyr Cloud and a NestJS BFF.

- **App:** https://t-web-latest-mochancodes-shell-mocha-habits-zephyr-de-0f6689-ze.zephyrcloud.app
- **Demo account:** `guest@mocha.demo` / `mocha-demo`

## The product

People create goals (daily, or a number of times per week or month) and check them in. Each
check-in earns points, finishing several goals in a day earns a bonus, days in a row build a
streak, and points buy shields that protect it. Goals can have numeric targets (200 pages) whose
daily pace recalibrates. The Performance page shows a yearly graph, streak records and badges.

The demo covers four pages of the real product (Home, Goals, Performance, Settings) and its
sign-in flow, with the same design system and behavior.

## Architecture

```
shell (host) ──Module Federation──► goals (Home, Goals)
     │                         └──► performance (Performance)
     ▼ HTTPS + Bearer token
NestJS BFF ──► PostgreSQL
           └─► Brevo (e-mails)
```

The shell loads each remote at runtime through a Zephyr tag, so a remote ships without
rebuilding the shell. Shared code lives in `frontend/shared/` (API client, Zod contracts, UI,
text, test helpers).

## External services

| Service | Used for |
|---|---|
| Zephyr Cloud | Hosts the three frontends; the `web_latest_mochancodes` tag points the shell at the latest remotes |
| Render | Runs the API (Docker, [render.yaml](render.yaml)) |
| Neon | PostgreSQL for the deployed API |
| Brevo | Sign-up codes and password-reset e-mails |
| GitHub Packages | The private design system (`@mocha/design-system`) |
| GitHub Actions | CI: tests and the coverage gate |

## Running locally

Requires Node 22+, pnpm, Docker, and `NODE_AUTH_TOKEN` (a GitHub token with `read:packages`)
for the private design system.

```sh
pnpm install
pnpm dev:api   # Postgres + API on :3333
pnpm dev       # shell :3000, goals :3001, performance :3002
```

Deploy: `pnpm deploy:zephyr` publishes the frontends; the API deploys on Render from `main`.
To release one remote, `pnpm deploy:goals` or `pnpm deploy:performance`: it publishes the
remote, then the shell, because the shell's stylesheet is the app's only Tailwind build and
holds the remotes' classes (see `frontend/shell/src/styles/app.css`). The Zephyr tag the
shell resolves the remotes through is in `frontend/shell/.env.zephyr`.

## Tests

```sh
pnpm test                  # all projects
pnpm test:coverage         # with an HTML report in coverage/index.html
pnpm test:coverage:check   # fails under 50% coverage
```

| Kind | Libraries |
|---|---|
| Page and component tests | Jest, React Testing Library, user-event, jest-dom |
| HTTP integration | Jest, nock |
| Backend unit and end-to-end | Vitest, supertest, a throwaway PostgreSQL database |

Page tests render each page with real recorded API responses. The backend e2e tests run the
whole API over HTTP, sign-in included.

## Tooling

A pnpm workspace driven by Nx: `pnpm build`, `typecheck`, `lint` and `test` run the target in
every project, in dependency order, and Nx caches each result (locally in `.nx/cache`, restored
in CI). `pnpm test:coverage` goes through the same cache, project by project.

Two TypeScript versions on purpose: the root uses TypeScript 7 (the Go port, fast `tsc`), but
the backend pins TypeScript 6, because `nest build` drives the compiler through its JavaScript
API, which TypeScript 7 doesn't ship. Move the backend when Nest supports it.

## CI

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs typecheck, lint, build and every test
on each push and pull request. It fails when coverage is under 50% (lines, statements,
functions or branches). A local `pre-push` hook runs the same check and blocks the push. CI
installs the private design system with the workflow's own `GITHUB_TOKEN`, so the package must
grant this repository read access: in the package's settings on GitHub, *Manage Actions access*
→ *Add repository* → this repo, role *Read*.

## Next features

- **Move the API to AWS, emulated locally with Floci:** a Lambda entrypoint for the Nest app,
  API Gateway, S3 for photo uploads and RDS, all declared with OpenTofu and run locally on Floci
  before a real AWS account.
- Change password and delete account in Settings.
- Zephyr environments (staging, production) promoted by tag.
