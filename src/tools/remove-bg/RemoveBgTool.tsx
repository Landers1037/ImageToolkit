import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageStore } from '@/store/imageStore'
import { removeBackgroundFromFile } from '@/lib/image/removeBackground'
import { toast } from 'sonner'

export function RemoveBgTool() {
  const tool = getToolById('remove-bg')!
  const sourceFile = useImageStore((s) => s.sourceFile)
  const sourceUrl = useImageStore((s) => s.sourceUrl)
  const processedUrl = useImageStore((s) => s.processedUrl)
  const isProcessing = useImageStore((s) => s.isProcessing)
  const progress = useImageStore((s) => s.progress)
  const progressLabel = useImageStore((s) => s.progressLabel)
  const setProcessing = useImageStore((s) => s.setProcessing)
  const setProgress = useImageStore((s) => s.setProgress)
  const setResult = useImageStore((s) => s.setResult)
  const setError = useImageStore((s) => s.setError)

  const handleProcess = async () => {
    if (!sourceFile) {
      toast.error('请先上传图片')
      return
    }
    setError(null)
    setProcessing(true, '正在加载 AI 模型…')
    setProgress(5)
    try {
      const blob = await removeBackgroundFromFile(sourceFile, (key, current, total) => {
        const pct = total > 0 ? Math.round((current / total) * 100) : 0
        const label =
          key.includes('fetch') || key.includes('download')
            ? '正在下载模型…'
            : '正在消除背景…'
        setProgress(pct, label)
      })
      setResult(blob)
      toast.success('背景已消除')
    } catch (e) {
      const msg = e instanceof Error ? e.message : '背景消除失败'
      setError(msg)
      toast.error(msg)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <ToolWorkspace
      tool={tool}
      mime="image/png"
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceUrl}
          label={processedUrl ? '抠图结果' : '原图预览'}
        />
      }
    >
      <div className="flex flex-col gap-6">
        <p className="text-sm text-muted-foreground">
          使用浏览器端 AI 模型处理，图片不会上传至服务器。首次使用需下载约 30MB
          模型，请耐心等待。
        </p>
        {isProcessing && (
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{progressLabel}</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}
        <Button onClick={() => void handleProcess()} disabled={!sourceFile || isProcessing}>
          {isProcessing ? '处理中…' : '消除背景'}
        </Button>
      </div>
    </ToolWorkspace>
  )
}
