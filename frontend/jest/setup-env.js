// Runs before each test file's imports: what Vite would put in import.meta.env.
// An absolute address, because fetch under Node has no page to resolve `/api`
// against. Tests intercept it with nock.
process.env.VITE_API_URL = 'http://api.test/api'
