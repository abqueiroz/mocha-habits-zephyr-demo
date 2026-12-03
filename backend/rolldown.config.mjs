// Bundles the compiled API (`dist/`, from `nest build`) into a few files for
// the Docker image, which then needs no node_modules. Same approach as the
// Mocha API: loading thousands of module files is what makes a cold start
// slow on a small CPU (and, later, on Lambda). Decorators are already
// compiled by tsc, so this only joins JavaScript.
import { defineConfig } from 'rolldown';

export default defineConfig({
  input: {
    main: 'dist/main.js',
    migrate: 'dist/database/migrate.js',
    seed: 'dist/database/seed.js',
  },
  platform: 'node',
  external: [
    /^node:/,
    // Optional peers that Nest, Express and pg load only when installed.
    // None of them is used here.
    /^@nestjs\/microservices(\/|$)/,
    /^@nestjs\/websockets(\/|$)/,
    /^@nestjs\/platform-socket\.io(\/|$)/,
    /^class-transformer(\/|$)/,
    /^class-validator(\/|$)/,
    '@fastify/static',
    'pg-native',
  ],
  output: {
    dir: 'bundle',
    // Chunk names carry a content hash: without this, every build would leave
    // the previous build's chunks next to the new ones.
    cleanDir: true,
    format: 'esm',
    chunkFileNames: 'chunks/[name]-[hash].js',
    sourcemap: true,
  },
});
