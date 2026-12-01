import type { PrismaClient } from '../../generated/prisma/client.ts'

export const TEST_DATABASE = 'bowlathon_test'

/** Empties every table. Only works on the test database, so a wrong DATABASE_URL can't delete real data. */
export async function emptyDatabase(prisma: PrismaClient) {
  const [database] = await prisma.$queryRaw<{ name: string }[]>`
    SELECT current_database()::text AS name`
  if (database?.name !== TEST_DATABASE) {
    throw new Error(`Only ${TEST_DATABASE} can be emptied, but this is ${database?.name}`)
  }

  const tables = await prisma.$queryRaw<{ name: string }[]>`
    SELECT quote_ident(tablename) AS name
    FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`
  const names = tables.map((table) => table.name).join(', ')
  await prisma.$executeRawUnsafe(`TRUNCATE ${names} RESTART IDENTITY CASCADE`)
}
