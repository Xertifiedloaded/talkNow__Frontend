import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'
import { loadEnvFiles, mongoUrl } from './env.mjs'

loadEnvFiles()

const require = createRequire(import.meta.url)
const prismaCli = path.join(path.dirname(require.resolve('prisma/package.json')), 'build', 'index.js')

const result = spawnSync(process.execPath, [prismaCli, 'db', 'push', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, MONGODB_URI: mongoUrl() },
})

process.exit(result.status ?? 1)
