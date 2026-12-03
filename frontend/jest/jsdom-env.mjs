/**
 * jsdom, plus Node's fetch. jsdom has no fetch, and the pages call the API
 * through React Query; with Node's, nock intercepts those calls as it does in
 * the integration tests. AbortController/AbortSignal come along: React Query
 * aborts requests, and Node's fetch only accepts its own signals.
 *
 * jest-environment-jsdom is a devDependency of the package under test (pnpm
 * keeps it out of reach from this folder), so it is resolved from there.
 */
import { createRequire } from 'node:module'

const require = createRequire(`${process.cwd()}/package.json`)
const { TestEnvironment } = require('jest-environment-jsdom')

const FROM_NODE = [
  'fetch',
  'Request',
  'Response',
  'Headers',
  'AbortController',
  'AbortSignal',
  // Web Streams: Response bodies, and nock's fetch interceptor.
  'ReadableStream',
  'WritableStream',
  'TransformStream',
  'CompressionStream',
  'DecompressionStream',
  'TextEncoder',
  'TextDecoder',
  'structuredClone',
]

export default class JsdomWithFetch extends TestEnvironment {
  constructor(config, context) {
    super(config, context)
    for (const name of FROM_NODE) this.global[name] = globalThis[name]
  }
}
