import { Link, useLocation } from 'react-router-dom'
import { ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Header() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <header className="sticky top-0 z-50 border-b border-white/6 glass-strong">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-display text-sm font-semibold tracking-tight text-foreground sm:text-base"
        >
          <span className="flex size-8 items-center justify-center rounded-lg icon-well">
            <ImageIcon className="size-4 text-primary" />
          </span>
          ImageToolkit
        </Link>
        <nav className="flex items-center gap-2">
          {!isHome && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              asChild
            >
              <Link to="/">返回首页</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  )
}
