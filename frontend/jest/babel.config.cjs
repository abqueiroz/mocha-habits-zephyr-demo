/**
 * Babel for Jest only (Vite builds the apps). It strips TypeScript and JSX and
 * keeps ES modules as they are: Jest runs in native ESM mode, so the design
 * system (an ESM-only package) loads without being transformed.
 */
// Presets are devDependencies of the package under test (pnpm doesn't make
// them visible from this folder), so they are resolved from where Jest runs.
const fromPackage = (name) => require.resolve(name, { paths: [process.cwd()] })

module.exports = {
  presets: [
    [fromPackage('@babel/preset-typescript'), { onlyRemoveTypeImports: true }],
    [fromPackage('@babel/preset-react'), { runtime: 'automatic' }],
  ],
  plugins: [require.resolve('./import-meta-env.cjs')],
}
