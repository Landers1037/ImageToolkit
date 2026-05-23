import { Download, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { canvasToBlob, defaultFilename, triggerDownload } from '@/lib/image/export'
import type { ImageFormat } from '@/lib/image/canvas'
import { useImageStore } from '@/store/imageStore'

type DownloadBarProps = {
  mime?: ImageFormat
  /** 覆盖下载扩展名，如 ico */
  downloadExt?: 'ico'
  getCanvas?: () => HTMLCanvasElement | null
}

export function DownloadBar({
  mime = 'image/png',
  downloadExt,
  getCanvas,
}: DownloadBarProps) {
  const sourceFile = useImageStore((s) => s.sourceFile)
  const processedBlob = useImageStore((s) => s.processedBlob)
  const isProcessing = useImageStore((s) => s.isProcessing)
  const progress = useImageStore((s) => s.progress)
  const progressLabel = useImageStore((s) => s.progressLabel)
  const reset = useImageStore((s) => s.reset)

  const handleDownload = async () => {
    let blob = processedBlob
    if (!blob && getCanvas) {
      const canvas = getCanvas()
      if (canvas) blob = await canvasToBlob(canvas, mime)
    }
    if (!blob) return
    const name = sourceFile?.name ?? 'image'
    triggerDownload(
      blob,
      defaultFilename(name, downloadExt ?? mime),
    )
  }

  const canDownload = Boolean(processedBlob || getCanvas?.())

  return (
    <div className="flex flex-col gap-4">
      {isProcessing && (
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{progressLabel || '处理中…'}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} />
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Button
          disabled={!canDownload || isProcessing}
          onClick={() => void handleDownload()}
        >
          <Download data-icon="inline-start" />
          下载结果
        </Button>
        <Button variant="outline" onClick={reset}>
          <RotateCcw data-icon="inline-start" />
          重新开始
        </Button>
      </div>
    </div>
  )
}
