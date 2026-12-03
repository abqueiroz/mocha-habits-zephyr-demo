/**
 * Babel plugin for tests: `import.meta.env` becomes `process.env`.
 *
 * Vite fills `import.meta.env` at build time; under Jest it doesn't exist, and
 * `import.meta.env.VITE_API_URL` would throw. Tests set the variables they
 * need on `process.env` (see setup-env.js).
 */
module.exports = ({ types: t }) => ({
  name: 'import-meta-env',
  visitor: {
    MemberExpression(path) {
      const { object, property, computed } = path.node
      if (
        !computed &&
        t.isMetaProperty(object) &&
        object.meta.name === 'import' &&
        object.property.name === 'meta' &&
        t.isIdentifier(property, { name: 'env' })
      ) {
        path.replaceWith(t.memberExpression(t.identifier('process'), t.identifier('env')))
      }
    },
  },
})
