import type { FastifyInstance } from 'fastify'
import { exportLinksCsv } from '../functions/export-links-csv.js'
import { R2StorageProvider } from '../storage/providers/r2-storage.js'

export async function exportLinksRoute(app: FastifyInstance) {
  app.get('/links/export', async (_request, reply) => {
    const storage = new R2StorageProvider()
    const { url } = await exportLinksCsv(storage)
    return reply.status(200).send({ url })
  })
}
