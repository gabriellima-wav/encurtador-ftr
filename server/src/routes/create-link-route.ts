import type { FastifyInstance } from 'fastify'
import { ZodError } from 'zod'
import { createLink } from '../functions/create-link.js'

export async function createLinkRoute(app: FastifyInstance) {
  app.post('/links', async (request, reply) => {
    const { originalUrl, shortUrl } = request.body as {
      originalUrl: string
      shortUrl: string
    }

    try {
      const link = await createLink({ originalUrl, shortUrl })
      return reply.status(201).send(link)
    } catch (err: unknown) {
      if (err instanceof ZodError) {
        const firstIssue = err.issues[0]
        return reply
          .status(400)
          .send({ message: firstIssue?.message ?? 'Dados inválidos.' })
      }

      const message = err instanceof Error ? err.message : 'Erro interno.'

      if (message.includes('unique') || message.includes('duplicate')) {
        return reply
          .status(409)
          .send({ message: 'URL encurtada já está em uso.' })
      }

      throw err
    }
  })
}
