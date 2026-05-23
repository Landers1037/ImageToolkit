import { useCallback, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { GlassCard } from '@/components/layout/GlassCard'
import { cn } from '@/lib/utils'
import { useImageStore } from '@/store/imageStore'

export function ImageDropzone({ className }: { className?: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const setSource = useImageStore((s) => s.setSource)
  const sourceUrl = useImageStore((s) => s.sourceUrl)
  const error = useImageStore((s) => s.error)

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return
      await setSource(file)
    },
    [setSource],
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const file = e.dataTransfer.files[0]
      void handleFile(file)
    },
    [handleFile],
  )

  if (sourceUrl) {
    return (
      <GlassCard className={cn('flex flex-col gap-3', className)}>
        <img
          src={sourceUrl}
          alt="已上传图片"
          className="max-h-48 w-full rounded-lg object-contain"
        />
        <p className="text-sm text-muted-foreground">已加载原图，可在下方调整参数并处理</p>
        <button
          type="button"
          className="text-sm text-primary underline-offset-4 hover:underline"
          onClick={() => inputRef.current?.click()}
        >
          更换图片
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </GlassCard>
    )
  }

  return (
    <GlassCard
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-4 border-dashed py-12 transition-colors',
        dragging && 'border-primary/30 bg-primary/5',
        className,
      )}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
      }}
    >
      <Upload className="size-10 text-primary" />
      <div className="flex flex-col gap-1 text-center">
        <p className="font-medium">拖拽图片到此处，或点击上传</p>
        <p className="text-sm text-muted-foreground">支持 JPG、PNG、WebP 等，最大 20MB</p>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
    </GlassCard>
  )
}
