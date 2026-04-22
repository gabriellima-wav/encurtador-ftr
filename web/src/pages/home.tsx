import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, Trash, DownloadSimple as DownloadSimpleIcon, Spinner, CaretRight, CopySimple } from 'phosphor-react'
import { isAxiosError } from 'axios'
import { useState } from 'react'

import { getLinks } from '../http/get-links'
import { createLink } from '../http/create-link'
import { deleteLink } from '../http/delete-link'
import { exportLinks } from '../http/export-links'
import type { Link as LinkType } from '../lib/types'

const createLinkSchema = z.object({
  originalUrl: z.string().url({ message: 'Informe uma URL válida.' }),
  shortUrl: z
    .string()
    .min(1, { message: 'Informe o encurtamento.' })
    .regex(/^[a-z0-9-]+$/, {
      message: 'Use apenas letras minúsculas, números e hifens.',
    }),
})

type CreateLinkForm = z.infer<typeof createLinkSchema>

export function HomePage() {
  const queryClient = useQueryClient()

  const { data: links, isLoading } = useQuery({
    queryKey: ['links'],
    queryFn: getLinks,
  })

  const createMutation = useMutation({
    mutationFn: createLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['links'] })
      reset()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['links'] })
    },
  })

  const exportMutation = useMutation({
    mutationFn: exportLinks,
    onSuccess: ({ url }) => {
      window.open(url, '_blank')
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateLinkForm>({
    resolver: zodResolver(createLinkSchema),
  })

  async function onSubmit(data: CreateLinkForm) {
    try {
      await createMutation.mutateAsync(data)
    } catch (err) {
      if (isAxiosError(err)) {
        const status = err.response?.status
        const message = err.response?.data?.message ?? 'Erro desconhecido.'

        if (status === 409) {
          setError('shortUrl', { message: 'Este encurtamento já está em uso.' })
          return
        }

        if (status === 400) {
          setError('shortUrl', { message })
          return
        }
      }
    }
  }

  return (
    <main className="min-h-screen px-4 py-10 bg-(--background) text-(--text-primary)">
      <div className="max-w-245 mx-auto flex flex-col gap-8">
        {/* Header */}
        <div className="flex items-center gap-2">
          <Link size={28} weight="fill" className="text-(--primary)" />
          <h1 className="text-2xl font-bold text-(--text-primary)">Encurtador Ftr</h1>
        </div>

        {/* Main grid: Form and List side by side on desktop */}
        <div className="flex flex-col gap-2 lg:flex-row lg:gap-4 lg:items-start lg:w-max lg:mx-auto">
          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="border border-(--border) bg-(--surface) rounded-lg p-6 flex flex-col gap-4 w-full lg:w-95 lg:h-99">
            <h3 className="text-lg font-semibold text-(--text-primary)">Novo Link</h3>
            <div className="mt-3 border-t border-(--border)" />

            <div className="flex flex-col gap-1">
              <label htmlFor="originalUrl" className="text-sm font-medium text-(--text-secondary)">URL Original</label>
              <input id="originalUrl" type="url" placeholder="www.exemplo.com.br" {...register('originalUrl')} className="border border-(--border) bg-(--background) text-(--text-primary) w-full lg:w-79 h-12 rounded-lg px-4 text-sm leading-12 outline-none focus:ring-2 focus:ring-(--primary) placeholder:text-(--text-muted)" />
              <span className="text-xs text-(--error) min-h-5 block" aria-live="polite">{errors.originalUrl?.message ?? '\u00A0'}</span>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="shortUrl" className="text-sm font-medium text-(--text-secondary)">Encurtamento</label>
              <div className="flex items-center border border-(--border) bg-(--background) w-full lg:w-79 h-12 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-(--primary)">
                <span className="px-3 text-sm border-r border-(--border) text-(--text-muted)">{import.meta.env.VITE_FRONTEND_URL ?? 'http://localhost:5173'}/</span>
                <input id="shortUrl" type="text" {...register('shortUrl')} className="flex-1 bg-transparent h-full px-3 text-sm leading-12 outline-none placeholder:text-(--text-muted) text-(--text-primary)" />
              </div>
              <span className="text-xs text-(--error) min-h-5 block" aria-live="polite">{errors.shortUrl?.message ?? '\u00A0'}</span>
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full lg:w-79 h-12 shrink-0 bg-(--primary) text-(--text-inverse) hover:bg-(--primary-hover) disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
              {isSubmitting && <Spinner size={16} className="animate-spin text-(--text-inverse)" />}
              Salvar link
            </button>
          </form>

          {/* Links list */}
          <div className="border border-(--border) bg-(--surface) rounded-lg p-6 w-full lg:w-145 lg:h-99 flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-(--text-primary)">Meus links</h2>
              <button
                onClick={() => exportMutation.mutate()}
                disabled={exportMutation.isPending || !links?.length}
                className="w-25 h-8 flex items-center justify-center gap-2 border border-(--border) rounded bg-(--gray-200) text-xs text-gray-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {exportMutation.isPending ? (
                  <Spinner size={14} className="animate-spin text-gray-500" />
                ) : (
                  <DownloadSimpleIcon size={14} />
                )}
                Baixar CSV
              </button>
            </div>

            <div className="mt-4 border-t border-(--border)" />

            <div className="mt-2 flex-1 overflow-auto">
              {isLoading && (
                <div className="flex items-center justify-center py-12">
                  <Spinner size={24} className="animate-spin text-(--primary)" />
                </div>
              )}

              {!isLoading && links?.length === 0 && (
                <div className="border border-(--border) bg-(--surface) rounded-lg p-10 flex flex-col items-center gap-3 text-center">
                  <Link size={32} weight="light" className="text-(--text-muted)" />
                  <p className="text-sm text-(--text-muted)">
                    Nenhum link cadastrado ainda.
                    <br />
                    Crie seu primeiro encurtamento acima!
                  </p>
                </div>
              )}

              <div className="flex flex-col divide-y divide-(--border)">
                {links?.map((link) => (
                  <LinkItem
                    key={link.id}
                    link={link}
                    onDelete={() => deleteMutation.mutate(link.id)}
                    isDeleting={deleteMutation.isPending}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

interface LinkItemProps {
  link: LinkType
  onDelete: () => void
  isDeleting: boolean
}

function LinkItem({ link, onDelete, isDeleting }: LinkItemProps) {
  const frontendUrl = import.meta.env.VITE_FRONTEND_URL ?? 'http://localhost:5173'

  const [copied, setCopied] = useState(false)

  return (
    <div className="py-3 px-4 flex items-center justify-between gap-3">
      <div className="flex-1 min-w-0">
        <a
          href={`${frontendUrl}/${link.shortUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:opacity-80 text-sm font-medium flex items-center gap-1 truncate text-(--primary)"
        >
          {frontendUrl}/{link.shortUrl}
          <CaretRight size={12} className="shrink-0" weight="fill" />
        </a>
        <p className="text-xs truncate mt-0.5 text-(--text-muted)">{link.originalUrl}</p>
      </div>

      <div className="flex items-center gap-3 text-xs text-(--text-muted)">
        <span className="text-(--text-muted)">{link.accessCount} acesso{link.accessCount !== 1 ? 's' : ''}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const url = `${frontendUrl}/${link.shortUrl}`
              navigator.clipboard?.writeText(url)?.then(() => setCopied(true)).catch(() => {})
              setTimeout(() => setCopied(false), 2000)
            }}
            className={`w-8 h-8 bg-(--gray-200) rounded-sm flex items-center justify-center hover:bg-(--primary) hover:text-(--text-inverse) disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${copied ? 'text-(--primary)' : 'text-(--text-secondary)'}`}
            aria-label="Copiar link"
          >
            <CopySimple size={16} />
          </button>

          <button
            onClick={onDelete}
            disabled={isDeleting}
            className="w-8 h-8 bg-(--gray-200) rounded-sm flex items-center justify-center hover:bg-(--primary) hover:text-(--text-inverse) disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-(--text-secondary)"
            aria-label="Deletar link"
          >
            <Trash size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
