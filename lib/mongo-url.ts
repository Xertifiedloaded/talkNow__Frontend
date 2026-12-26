const DEFAULT_DATABASE = 'whatnow'

/**
 * The MongoDB Atlas integration supplies a connection string without a database
 * name. Prisma requires one, so we append the app's database when it is missing.
 */
export function mongoUrl(raw: string | undefined = process.env.MONGODB_URI): string {
  if (!raw) throw new Error('MONGODB_URI is not set. Connect MongoDB Atlas before using the database.')

  const url = new URL(raw)
  if (url.pathname && url.pathname !== '/') return raw
  url.pathname = `/${DEFAULT_DATABASE}`
  return url.toString()
}
