import { Button } from '@/components/ui/button'
import {
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
} from 'lucide-react'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageProcessor } from '@/hooks/useImageProcessor'
import { applyTransform, type TransformOp } from '@/lib/image/transform'
import { canvasToBlob } from '@/lib/image/export'

const ACTIONS: { op: TransformOp; label: string; icon: typeof RotateCw }[] = [
  { op: 'rotate-90-cw', label: '顺时针 90°', icon: RotateCw },
  { op: 'rotate-90-ccw', label: '逆时针 90°', icon: RotateCcw },
  { op: 'rotate-180', label: '旋转 180°', icon: RotateCw },
  { op: 'flip-x', label: '水平翻转', icon: FlipHorizontal2 },
  { op: 'flip-y', label: '垂直翻转', icon: FlipVertical2 },
]

async function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  const img = new Image()
  img.src = url
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = () => reject(new Error('图片加载失败'))
  })
  return img
}

export function TransformTool() {
  const tool = getToolById('transform')!
  const { sourceImage, processedUrl, sourceUrl, run } = useImageProcessor()

  const handleTransform = (op: TransformOp) => {
    if (!sourceImage && !processedUrl) return
    void run(async () => {
      const input = processedUrl
        ? await loadImageFromUrl(processedUrl)
        : sourceImage!
      const canvas = applyTransform(input, op)
      return canvasToBlob(canvas, 'image/png')
    })
  }

  return (
    <ToolWorkspace
      tool={tool}
      mime="image/png"
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceUrl}
          label={processedUrl ? '变换后' : '原图预览'}
        />
      }
    >
      <p className="text-sm text-muted-foreground">
        每次点击应用一种变换，可多次操作后下载最终结果。
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {ACTIONS.map(({ op, label, icon: Icon }) => (
          <Button
            key={op}
            variant="outline"
            className="h-auto flex-col gap-2 py-4"
            disabled={!sourceImage}
            onClick={() => handleTransform(op)}
          >
            <Icon className="size-5 text-primary" />
            <span className="text-xs">{label}</span>
          </Button>
        ))}
      </div>
    </ToolWorkspace>
  )
}
