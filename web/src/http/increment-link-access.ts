import { api } from '../lib/axios'
import type { Link } from '../lib/types'

export async function incrementLinkAccess(id: string): Promise<Link> {
  const response = await api.patch<Link>(`/links/${id}/access`)
  return response.data
}
