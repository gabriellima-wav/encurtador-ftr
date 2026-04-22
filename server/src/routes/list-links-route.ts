import type { FastifyInstance } from 'fastify'
import { listLinks } from '../functions/list-links.js'

export async function listLinksRoute(app: FastifyInstance) {
  app.get('/links', async (_request, reply) => {
    const allLinks = await listLinks()
    return reply.status(200).send(allLinks)
  })
}
