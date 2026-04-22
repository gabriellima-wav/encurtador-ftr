import { eq, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { links } from '../db/schema.js'

export async function incrementLinkAccess(id: string) {
  const [updated] = await db
    .update(links)
    .set({ accessCount: sql`${links.accessCount} + 1` })
    .where(eq(links.id, id))
    .returning()

  return updated ?? null
}
