import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Spinner } from 'phosphor-react'
import { getLinkByShortUrl } from '../http/get-link-by-short-url'
import { incrementLinkAccess } from '../http/increment-link-access'

export function RedirectPage() {
  const { shortUrl } = useParams<{ shortUrl: string }>()
  const navigate = useNavigate()

  const { data: link, isError } = useQuery({
    queryKey: ['link', shortUrl],
    queryFn: () => getLinkByShortUrl(shortUrl!),
    retry: false,
    enabled: !!shortUrl,
  })

  const incrementMutation = useMutation({
    mutationFn: incrementLinkAccess,
  })

  useEffect(() => {
    if (link) {
      incrementMutation.mutate(link.id)
      window.location.href = link.originalUrl
    }
  }, [link]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isError) {
      navigate('/404', { replace: true })
    }
  }, [isError, navigate])

  return (
    <main className="min-h-screen flex items-center justify-center bg-(--background)">
      <div className="flex flex-col items-center gap-3 text-(--text-secondary)">
        <Spinner size={32} className="animate-spin text-(--primary)" />
        <p className="text-sm">Redirecionando...</p>
      </div>
    </main>
  )
}