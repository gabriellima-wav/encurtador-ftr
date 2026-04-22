import type { FastifyInstance } from 'fastify'
import { getLinkByShortUrl } from '../functions/get-link-by-short-url.js'

export async function getLinkRoute(app: FastifyInstance) {
  app.get<{ Params: { shortUrl: string } }>(
    '/links/:shortUrl',
    async (request, reply) => {
      const { shortUrl } = request.params
      const link = await getLinkByShortUrl(shortUrl)

      if (!link) {
        return reply.status(404).send({ message: 'Link não encontrado.' })
      }

      return reply.status(200).send(link)
    },
  )
}
