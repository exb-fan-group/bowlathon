import { PrismaPg } from '@prisma/adapter-pg'
import { describe, expect, it } from 'vitest'
import { PrismaClient } from '../../generated/prisma/client.ts'
import { prisma } from '../lib/prisma.ts'
import { emptyDatabase } from './db.ts'

describe('test database', () => {
  // The username is unique, so the second run fails if the first one's data is still there.
  it.each([1, 2])('starts every test with empty tables (run %i)', async () => {
    const user = await prisma.user.create({ data: { username: 'ana', passwordHash: 'x' } })
    expect(user.id).toBe(1)
  })

  it("won't empty any other database", async () => {
    const url = new URL(process.env.DATABASE_URL!)
    url.pathname = '/postgres'
    const other = new PrismaClient({ adapter: new PrismaPg({ connectionString: url.href }) })
    try {
      await expect(emptyDatabase(other)).rejects.toThrow('but this is postgres')
    } finally {
      await other.$disconnect()
    }
  })
})
