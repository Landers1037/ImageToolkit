import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type GlassCardProps = ComponentProps<'div'> & {
  strong?: boolean
}

export function GlassCard({
  className,
  strong = false,
  children,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl p-6 transition-shadow',
        strong ? 'glass-strong' : 'glass',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
