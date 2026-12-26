
import { randomBytes, randomUUID, scryptSync } from 'node:crypto'
import { createRequire } from 'node:module'
import { loadEnvFiles, mongoUrl } from './env.mjs'

const [, , rawEmail, password, ...nameParts] = process.argv
const email = (rawEmail ?? '').trim().toLowerCase()
const name = nameParts.join(' ').trim() || 'Administrator'

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !password || password.length < 8) {
  console.error('Usage: pnpm admin:create <email> <password (min 8 chars)> [name]')
  process.exit(1)
}

function hashPassword(value) {
  const salt = randomBytes(16).toString('base64url')
  const derived = scryptSync(value, salt, 64).toString('base64url')
  return `scrypt$${salt}$${derived}`
}

loadEnvFiles()

const require = createRequire(import.meta.url)
const { PrismaClient } = require('@prisma/client')
const url = mongoUrl()
const db = new PrismaClient({ datasources: { db: { url } } })

try {
  const passwordHash = hashPassword(password)
  const existing = await db.user.findUnique({ where: { email }, select: { id: true } })

  if (existing) {
    await db.user.update({
      where: { id: existing.id },
      data: { role: 'admin', status: 'active', passwordHash },
    })
    console.log(`Promoted and reset password for existing account: ${email}`)
  } else {
    await db.user.create({
      data: {
        id: randomUUID(),
        name,
        email,
        passwordHash,
        role: 'admin',
        status: 'active',
        searchText: `${name} ${email}`.toLowerCase(),
      },
    })
    console.log(`Created administrator: ${email}`)
  }

  const target = new URL(url)
  console.log(`Database: ${target.hostname}${target.pathname}`)
} finally {
  await db.$disconnect()
}
