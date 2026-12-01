import { afterAll, beforeEach } from 'vitest'
import { prisma } from '../lib/prisma.ts'
import { emptyDatabase } from './db.ts'

beforeEach(() => emptyDatabase(prisma))
afterAll(() => prisma.$disconnect())
