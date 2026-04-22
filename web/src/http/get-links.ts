import { api } from '../lib/axios'
import type { Link } from '../lib/types'

export async function getLinks(): Promise<Link[]> {
  const response = await api.get<Link[]>('/links')
  return response.data
}
