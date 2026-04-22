import { api } from '../lib/axios'

export async function exportLinks(): Promise<{ url: string }> {
  const response = await api.get<{ url: string }>('/links/export')
  return response.data
}
