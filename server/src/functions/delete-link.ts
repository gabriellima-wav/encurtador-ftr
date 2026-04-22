import { eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import { links } from '../db/schema.js'

export async function deleteLink(id: string) {
  const [deleted] = await db.delete(links).where(eq(links.id, id)).returning()
  return deleted ?? null
}
