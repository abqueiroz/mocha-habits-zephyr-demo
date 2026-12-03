/**
 * The shell types its remote imports by hand (remotes.d.ts, since the
 * federation plugin's dts is off). This keeps those declarations equal to
 * what each remote really exposes (its exposes.ts), so renaming an expose
 * fails here, not as "remote unavailable" in the browser.
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { exposes as goals } from '../../../goals/exposes'
import { exposes as performance } from '../../../performance/exposes'

const here = dirname(fileURLToPath(import.meta.url))
const frontend = join(here, '../../..')

const remotes = { goals, performance }

const exposed = Object.entries(remotes).flatMap(([remote, map]) =>
  Object.keys(map).map((key) => `${remote}/${key.replace(/^\.\//, '')}`),
)

const declared = [
  ...readFileSync(join(here, '../remotes.d.ts'), 'utf8').matchAll(/declare module '([^']+)'/g),
].map(([, name]) => name)

describe('remote declarations', () => {
  it('declares exactly what the remotes expose', () => {
    expect([...declared].sort()).toEqual([...exposed].sort())
  })

  it.each(Object.entries(remotes).flatMap(([remote, map]) => Object.entries(map).map(([key, file]) => [remote, key, file])))(
    '%s %s points at a file that exists',
    (remote, _key, file) => {
      expect(existsSync(join(frontend, remote, file))).toBe(true)
    },
  )
})
