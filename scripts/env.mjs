import fs from 'node:fs'
import path from 'node:path'

const ENV_FILES = ['.env.development.local', '.env.local', '.env']
const DEFAULT_DATABASE = 'whatnow'

export function loadEnvFiles(root = process.cwd()) {
  for (const file of ENV_FILES) {
    const full = path.join(root, file)
    if (fs.existsSync(full)) process.loadEnvFile(full)
  }
}

export function mongoUrl(raw = process.env.MONGODB_URI) {
  if (!raw) throw new Error('MONGODB_URI is not set. Connect MongoDB Atlas or add it to your environment.')

  const url = new URL(raw)
  if (url.pathname && url.pathname !== '/') return raw
  url.pathname = `/${DEFAULT_DATABASE}`
  return url.toString()
}
