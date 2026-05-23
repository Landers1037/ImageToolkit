import { Button } from '@/components/ui/button'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageProcessor } from '@/hooks/useImageProcessor'
import { applyGrayscale } from '@/lib/image/canvas'
import { canvasToBlob } from '@/lib/image/export'

export function GrayscaleTool() {
  const tool = getToolById('grayscale')!
  const { sourceImage, processedUrl, run } = useImageProcessor()

  const handleProcess = () => {
    if (!sourceImage) return
    void run(async () => {
      const canvas = applyGrayscale(sourceImage)
      return canvasToBlob(canvas, 'image/png')
    }, { successMessage: '已转为黑白' })
  }

  return (
    <ToolWorkspace
      tool={tool}
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceImage?.src ?? null}
          label={processedUrl ? '黑白效果' : '原图预览'}
        />
      }
    >
      <p className="text-sm text-muted-foreground">
        使用 Canvas 灰度滤镜将彩色图片转换为黑白，保留原始分辨率。
      </p>
      <Button onClick={handleProcess} disabled={!sourceImage}>
        转换为黑白
      </Button>
    </ToolWorkspace>
  )
}
