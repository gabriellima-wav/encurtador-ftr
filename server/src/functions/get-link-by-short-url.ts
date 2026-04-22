import { eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import { links } from '../db/schema.js'

export async function getLinkByShortUrl(shortUrl: string) {
  const [link] = await db.select().from(links).where(eq(links.shortUrl, shortUrl))
  return link ?? null
}
