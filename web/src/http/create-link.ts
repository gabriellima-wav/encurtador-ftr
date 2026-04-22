import { api } from '../lib/axios'
import type { Link } from '../lib/types'

interface CreateLinkInput {
  originalUrl: string
  shortUrl: string
}

export async function createLink(input: CreateLinkInput): Promise<Link> {
  const response = await api.post<Link>('/links', input)
  return response.data
}
