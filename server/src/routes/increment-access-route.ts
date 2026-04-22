import type { FastifyInstance } from 'fastify'
import { incrementLinkAccess } from '../functions/increment-link-access.js'

export async function incrementAccessRoute(app: FastifyInstance) {
  app.patch<{ Params: { id: string } }>(
    '/links/:id/access',
    async (request, reply) => {
      const { id } = request.params
      const updated = await incrementLinkAccess(id)

      if (!updated) {
        return reply.status(404).send({ message: 'Link não encontrado.' })
      }

      return reply.status(200).send(updated)
    },
  )
}
