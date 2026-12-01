import { defineConfig } from 'vitest/config'
import { TEST_DATABASE } from './src/test/db.ts'

// Vitest doesn't read .env by itself. CI passes DATABASE_URL directly.
try {
  process.loadEnvFile()
} catch {
  // No .env file.
}

if (!process.env.DATABASE_URL) {
  throw new Error('The backend tests need DATABASE_URL. Set it in backend/.env.')
}

// Same server, but a separate database, because the tests delete everything in it.
const url = new URL(process.env.DATABASE_URL)
url.pathname = `/${TEST_DATABASE}`

export default defineConfig({
  test: {
    env: { DATABASE_URL: url.href },
    globalSetup: './src/test/global-setup.ts',
    setupFiles: './src/test/setup.ts',
    // All test files use the same database, so they can't run at the same time.
    fileParallelism: false,
  },
})
