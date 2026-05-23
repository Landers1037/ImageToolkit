import { useEffect, useRef } from 'react'
import { GlassCard } from '@/components/layout/GlassCard'
import { cn } from '@/lib/utils'

type ImageCanvasPreviewProps = {
  imageUrl: string | null
  label?: string
  className?: string
}

export function ImageCanvasPreview({
  imageUrl,
  label = '预览',
  className,
}: ImageCanvasPreviewProps) {
  if (!imageUrl) {
    return (
      <GlassCard
        className={cn(
          'flex min-h-[280px] items-center justify-center text-muted-foreground',
          className,
        )}
      >
        处理后将在此显示结果
      </GlassCard>
    )
  }

  return (
    <GlassCard className={cn('flex flex-col gap-3', className)}>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <img
        src={imageUrl}
        alt={label}
        className="max-h-[min(60vh,480px)] w-full rounded-lg object-contain"
      />
    </GlassCard>
  )
}

type CanvasPreviewProps = {
  canvas: HTMLCanvasElement | null
  label?: string
  className?: string
}

export function CanvasPreview({
  canvas,
  label = '预览',
  className,
}: CanvasPreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const target = ref.current
    if (!target || !canvas) return
    const ctx = target.getContext('2d')
    if (!ctx) return
    target.width = canvas.width
    target.height = canvas.height
    ctx.clearRect(0, 0, target.width, target.height)
    ctx.drawImage(canvas, 0, 0)
  }, [canvas])

  if (!canvas) {
    return (
      <GlassCard
        className={cn(
          'flex min-h-[280px] items-center justify-center text-muted-foreground',
          className,
        )}
      >
        处理后将在此显示结果
      </GlassCard>
    )
  }

  return (
    <GlassCard className={cn('flex flex-col gap-3', className)}>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <canvas
        ref={ref}
        className="max-h-[min(60vh,480px)] w-full rounded-lg object-contain"
      />
    </GlassCard>
  )
}
