import { Link } from 'react-router-dom'

const notFoundImg = new URL('../public/img/Not Found/404.svg', import.meta.url).href

export function NotFoundPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-(--background)">
      <div className="flex flex-col items-center gap-4 text-center">
        <img src={notFoundImg} alt="404 — Página não encontrada" className="w-48 h-auto" />
        <h1 className="text-2xl font-bold text-(--text-primary)">Página não encontrada</h1>
        <p className="text-sm max-w-xs text-(--text-muted)">
          O link que você está tentando acessar não existe, foi removido ou é uma URL inválida.
        </p>
        <Link
          to="/"
          className="mt-2 transition-colors rounded-lg px-5 py-2.5 text-sm font-medium bg-(--primary) text-(--text-inverse) hover:bg-(--primary-hover)"
        >
          Voltar ao início
        </Link>
      </div>
    </main>
  )
}
