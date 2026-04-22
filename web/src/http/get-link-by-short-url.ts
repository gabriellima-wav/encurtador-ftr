import { api } from '../lib/axios'
import type { Link } from '../lib/types'

export async function getLinkByShortUrl(shortUrl: string): Promise<Link> {
  const response = await api.get<Link>(`/links/${shortUrl}`)
  return response.data
}
