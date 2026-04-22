import { desc } from 'drizzle-orm'
import { db } from '../db/index.js'
import { links } from '../db/schema.js'

export async function listLinks() {
  return db.select().from(links).orderBy(desc(links.createdAt))
}
