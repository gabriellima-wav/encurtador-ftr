import { db } from '../db/index.js'
import { links } from '../db/schema.js'
import z from 'zod'

const SHORT_URL_REGEX = /^[a-z0-9-]+$/

const createLinkSchema = z.object({
  originalUrl: z.string().url({ message: 'URL original inválida.' }),
  shortUrl: z
    .string()
    .min(1)
    .regex(SHORT_URL_REGEX, {
      message: 'URL encurtada deve conter apenas letras minúsculas, números e hifens.',
    }),
})

export type CreateLinkInput = z.input<typeof createLinkSchema>

export async function createLink(input: CreateLinkInput) {
  const { originalUrl, shortUrl } = createLinkSchema.parse(input)

  const [link] = await db
    .insert(links)
    .values({ originalUrl, shortUrl })
    .returning()

  return link
}
