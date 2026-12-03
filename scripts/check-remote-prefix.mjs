#!/usr/bin/env node
// Every Tailwind class a remote writes must carry the remote's prefix
// (see frontend/goals/src/styles.css). An unprefixed class in a remote is
// only styled if the shell happens to generate the same class, which breaks
// silently the day the shell stops using it. This checks className strings
// and the string arguments of cn().
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const REMOTES = { 'frontend/goals/src': 'gl', 'frontend/performance/src': 'pf' }
const root = new URL('..', import.meta.url).pathname

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) yield* files(path)
    else if (/\.tsx$/.test(name) && !name.startsWith('main.')) yield path
  }
}

let problems = 0
for (const [dir, prefix] of Object.entries(REMOTES)) {
  for (const file of files(join(root, dir))) {
    const source = readFileSync(file, 'utf8')
    const strings = [
      ...[...source.matchAll(/className="([^"]*)"/g)].map((m) => m[1]),
      ...[...source.matchAll(/cn\(([^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/'([^']*)'/g)].map((s) => s[1])),
    ]
    for (const value of strings) {
      for (const token of value.split(/\s+/).filter(Boolean)) {
        if (!token.startsWith(`${prefix}:`)) {
          problems += 1
          console.error(`${file.replace(root, '')}: "${token}" lacks the ${prefix}: prefix`)
        }
      }
    }
  }
}
if (problems) process.exit(1)
console.log('Remote classes are all prefixed.')
