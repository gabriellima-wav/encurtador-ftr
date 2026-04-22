import type { FastifyInstance } from 'fastify'
import { deleteLink } from '../functions/delete-link.js'

export async function deleteLinkRoute(app: FastifyInstance) {
  app.delete<{ Params: { id: string } }>('/links/:id', async (request, reply) => {
    const { id } = request.params
    const deleted = await deleteLink(id)

    if (!deleted) {
      return reply.status(404).send({ message: 'Link não encontrado.' })
    }

    return reply.status(204).send()
  })
}
