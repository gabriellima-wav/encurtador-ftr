import { listLinks } from './list-links.js'
import type { StorageProvider } from '../storage/storage.js'

function buildCsvContent(
  rows: Awaited<ReturnType<typeof listLinks>>,
): string {
  const header = 'URL Original,URL Encurtada,Contagem de Acessos,Data de Criação'
  const body = rows
    .map(
      (row) =>
        `"${row.originalUrl}","${row.shortUrl}",${row.accessCount},"${row.createdAt.toISOString()}"`,
    )
    .join('\n')

  return [header, body].join('\n')
}

export async function exportLinksCsv(storage: StorageProvider) {
  const rows = await listLinks()
  const csvContent = buildCsvContent(rows)
  const fileName = `${crypto.randomUUID()}.csv`

  const buffer = Buffer.from(csvContent, 'utf-8')

  const { url } = await storage.uploadFileAsStream({
    path: `exports/${fileName}`,
    body: buffer,
    contentType: 'text/csv',
  })

  return { url }
}
