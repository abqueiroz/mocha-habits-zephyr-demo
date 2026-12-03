#!/usr/bin/env node
/**
 * pnpm test:coverage [--open] [--min <percent>]
 *
 * Runs every project's tests with coverage and writes one HTML report:
 *
 *   coverage/index.html          summary: each project, the total, links
 *   coverage/<project>/index.html   the project's file-by-file report
 *
 * Frontend packages use Jest; the backend uses Vitest, with its e2e tests
 * against a throwaway database on the docker compose Postgres, started here.
 * Without Docker the backend runs its unit tests only, and the report says so.
 *
 * --min 50 (or COVERAGE_MIN=50): fails when the total of lines, statements,
 * functions or branches is under that percentage. CI and the pre-push hook
 * run it as `pnpm test:coverage:check`.
 *
 * Each project runs through Nx (`<project>:test:coverage`), so a project whose
 * inputs haven't changed is served from the cache, its report included
 * ({projectRoot}/coverage, the target's output, see nx.json). The reports are
 * then copied here. Nx replays a cached run's output, so the test counts read
 * below are the same either way.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const out = join(root, 'coverage')
const open = process.argv.includes('--open')
const minArg = process.argv.indexOf('--min')
const minimum = Number(minArg > -1 ? process.argv[minArg + 1] : (process.env.COVERAGE_MIN ?? 0))

/** Each project that has a `test:coverage` script, with a short name for its folder. */
const projects = [
  { name: '@mocha-demo/backend', path: 'backend', dir: 'backend', label: 'backend (API)' },
  { name: '@mocha-demo/shell', path: 'frontend/shell', dir: 'shell', label: 'shell (host)' },
  { name: '@mocha-demo/goals', path: 'frontend/goals', dir: 'goals', label: 'goals (remote)' },
  { name: '@mocha-demo/performance', path: 'frontend/performance', dir: 'performance', label: 'performance (remote)' },
  { name: '@mocha-demo/api-client', path: 'frontend/shared/api-client', dir: 'api-client', label: 'shared/api-client' },
  { name: '@mocha-demo/ui', path: 'frontend/shared/ui', dir: 'ui', label: 'shared/ui' },
  { name: '@mocha-demo/messages', path: 'frontend/shared/messages', dir: 'messages', label: 'shared/messages' },
  { name: '@mocha-demo/state', path: 'frontend/shared/state', dir: 'state', label: 'shared/state' },
]

const log = (message) => console.log(`\x1b[36m[coverage]\x1b[0m ${message}`)

/** The backend's e2e tests need a Postgres server: the compose `db`, unless one is given. */
function e2eDatabase() {
  if (process.env.E2E_DATABASE_URL) return process.env.E2E_DATABASE_URL
  try {
    log('Starting the docker compose Postgres for the backend e2e tests')
    execFileSync('docker', ['compose', 'up', '-d', '--wait', 'db'], { cwd: root, stdio: 'ignore' })
    const port = process.env.POSTGRES_PORT ?? '5442'
    return `postgres://mocha:mocha@localhost:${port}/postgres`
  } catch {
    log('Docker is not available: the backend runs its unit tests only')
    return null
  }
}

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

const databaseUrl = e2eDatabase()
const results = []

for (const project of projects) {
  log(`${project.label}…`)
  // The report stays in the project (the Nx output it caches), copied here after.
  const env = { ...process.env }
  delete env.COVERAGE_DIR
  delete env.E2E_DATABASE_URL
  if (project.dir === 'backend' && databaseUrl) env.E2E_DATABASE_URL = databaseUrl
  const run = spawnSync(
    'pnpm',
    ['exec', 'nx', 'run', `${project.name}:test:coverage`, '--outputStyle=static'],
    { cwd: root, env, encoding: 'utf8' },
  )
  const report = join(root, project.path, 'coverage')
  if (existsSync(report)) cpSync(report, join(out, project.dir), { recursive: true })
  const summaryFile = join(out, project.dir, 'coverage-summary.json')
  const summary = existsSync(summaryFile) ? JSON.parse(readFileSync(summaryFile, 'utf8')).total : null
  // Nx keeps the runner's colors: strip them before reading the count.
  const output = (run.stdout + run.stderr).replace(/\x1b\[[0-9;]*m/g, '')
  const tests = output.match(/Tests:?\s+(?:\d+ failed[,|] )?(\d+) passed/)
  results.push({ ...project, ok: run.status === 0, summary, passed: tests ? Number(tests[1]) : null })
  if (run.status !== 0) {
    console.error(run.stdout.slice(-4000), run.stderr.slice(-4000))
    log(`\x1b[31m${project.label}: tests failed\x1b[0m`)
  }
}

const metrics = ['lines', 'statements', 'functions', 'branches']
const total = Object.fromEntries(
  metrics.map((metric) => {
    const covered = results.reduce((sum, r) => sum + (r.summary?.[metric].covered ?? 0), 0)
    const all = results.reduce((sum, r) => sum + (r.summary?.[metric].total ?? 0), 0)
    return [metric, { covered, total: all, pct: all ? Math.round((covered / all) * 10000) / 100 : 0 }]
  }),
)

const tone = (pct) => (pct >= 80 ? 'good' : pct >= 60 ? 'fair' : 'poor')
const cell = (m) =>
  m
    ? `<td class="num ${tone(m.pct)}"><div class="bar"><span style="width:${m.pct}%"></span></div><b>${m.pct.toFixed(1)}%</b><small>${m.covered}/${m.total}</small></td>`
    : '<td class="num">–</td>'
const rows = results
  .map(
    (r) => `<tr>
      <th><a href="${r.dir}/index.html">${r.label}</a>${r.ok ? '' : ' <span class="fail">tests failed</span>'}</th>
      <td class="num">${r.passed ?? '–'}</td>
      ${metrics.map((metric) => cell(r.summary?.[metric])).join('')}
    </tr>`,
  )
  .join('\n')
const passed = results.reduce((sum, r) => sum + (r.passed ?? 0), 0)

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Coverage · mocha-habits-zephyr-demo</title>
<style>
  :root { color-scheme: light dark; --good:#2f9e5a; --fair:#c98a12; --poor:#d0473b; --line:#8884; }
  body { font: 15px/1.5 system-ui, sans-serif; margin: 2.5rem auto; max-width: 64rem; padding: 0 1.25rem; }
  h1 { font-size: 1.5rem; margin: 0 0 .25rem } p { margin: .25rem 0 1.5rem; opacity: .75 }
  table { width: 100%; border-collapse: collapse } th, td { padding: .6rem .5rem; border-bottom: 1px solid var(--line); text-align: left }
  thead th { font-size: .8rem; text-transform: uppercase; letter-spacing: .04em; opacity: .7 }
  td.num { white-space: nowrap } td.num b { display: inline-block; min-width: 3.6rem } small { opacity: .6; margin-left: .35rem }
  .bar { display: inline-block; width: 4.5rem; height: .45rem; border-radius: 1rem; background: var(--line); margin-right: .5rem; vertical-align: middle; overflow: hidden }
  .bar span { display: block; height: 100% } .good .bar span { background: var(--good) } .fair .bar span { background: var(--fair) } .poor .bar span { background: var(--poor) }
  tfoot th, tfoot td { border-top: 2px solid var(--line); font-weight: 600 } a { color: inherit }
  .fail { color: var(--poor); font-size: .8rem; font-weight: 600 } .note { font-size: .85rem; margin-top: 1.5rem }
</style></head>
<body>
  <h1>Test coverage</h1>
  <p>${passed} tests · ${new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })} · backend ${databaseUrl ? 'unit + e2e (real Postgres)' : 'unit only (no Docker)'}</p>
  <table>
    <thead><tr><th>Project</th><th>Tests</th><th>Lines</th><th>Statements</th><th>Functions</th><th>Branches</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr><th>Total</th><td class="num">${passed}</td>${metrics.map((metric) => cell(total[metric])).join('')}</tr></tfoot>
  </table>
  <p class="note">Frontend: Jest (UI with React Testing Library, integration with nock). Backend: Vitest (unit, and e2e over HTTP with supertest).
  Excluded as wiring: each app's <code>main.tsx</code> and the remotes' <code>exposes/</code>. Click a project for its file-by-file report.</p>
</body></html>
`
writeFileSync(join(out, 'index.html'), html)

const pad = (text, size) => String(text).padEnd(size)
console.log(`\n${pad('Project', 24)}${pad('Tests', 8)}${metrics.map((m) => pad(m, 13)).join('')}`)
for (const r of [...results, { label: 'Total', passed, summary: total }]) {
  console.log(
    `${pad(r.label, 24)}${pad(r.passed ?? '–', 8)}${metrics.map((m) => pad(r.summary ? `${r.summary[m].pct}%` : '–', 13)).join('')}`,
  )
}
log(`HTML report: ${join(out, 'index.html')}`)
if (open) spawnSync(process.platform === 'darwin' ? 'open' : 'xdg-open', [join(out, 'index.html')])

const testsPassed = results.every((r) => r.ok)
const belowMinimum = metrics.filter((metric) => total[metric].pct < minimum)
if (minimum > 0) {
  if (belowMinimum.length) {
    log(
      `\x1b[31mCoverage below ${minimum}%: ${belowMinimum.map((m) => `${m} ${total[m].pct}%`).join(', ')}\x1b[0m`,
    )
  } else {
    log(`\x1b[32mCoverage at or above ${minimum}% on lines, statements, functions and branches\x1b[0m`)
  }
}
process.exitCode = testsPassed && belowMinimum.length === 0 ? 0 : 1
