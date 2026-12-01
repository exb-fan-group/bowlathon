import { execSync } from 'node:child_process'
import { PrismaPg } from '@prisma/adapter-pg'
import type { TestProject } from 'vitest/node'
import { PrismaClient } from '../../generated/prisma/client.ts'
import { TEST_DATABASE } from './db.ts'

/**
 * Deletes and recreates the test database once per run. Otherwise, migrations from another branch
 * stay in it and break the tests.
 */
export default async function setup({ config }: TestProject) {
  // Postgres can't delete the database you're connected to, so connect to `postgres` instead.
  const url = new URL(config.env.DATABASE_URL!)
  url.pathname = '/postgres'
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url.href }) })
  try {
    await prisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS ${TEST_DATABASE} WITH (FORCE)`)
  } finally {
    await prisma.$disconnect()
  }

  // Creates the database, then applies the migrations.
  execSync('npx prisma migrate deploy', {
    cwd: config.root,
    env: { ...process.env, ...config.env },
    stdio: 'pipe',
  })
}
