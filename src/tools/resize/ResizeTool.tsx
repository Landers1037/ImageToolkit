import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageProcessor } from '@/hooks/useImageProcessor'
import { resizeImage } from '@/lib/image/canvas'
import { canvasToBlob } from '@/lib/image/export'

export function ResizeTool() {
  const tool = getToolById('resize')!
  const { sourceImage, processedUrl, run, clearResult } = useImageProcessor()
  const [width, setWidth] = useState(800)
  const [height, setHeight] = useState(600)
  const [lockRatio, setLockRatio] = useState(true)
  const ratio = useMemo(() => {
    if (!sourceImage) return 1
    return sourceImage.naturalWidth / sourceImage.naturalHeight
  }, [sourceImage])

  useEffect(() => {
    if (sourceImage) {
      setWidth(sourceImage.naturalWidth)
      setHeight(sourceImage.naturalHeight)
      clearResult()
    }
  }, [sourceImage, clearResult])

  const handleWidth = (w: number) => {
    setWidth(w)
    if (lockRatio) setHeight(Math.round(w / ratio))
  }

  const handleHeight = (h: number) => {
    setHeight(h)
    if (lockRatio) setWidth(Math.round(h * ratio))
  }

  const handleProcess = () => {
    if (!sourceImage) return
    void run(async () => {
      const canvas = resizeImage(sourceImage, width, height)
      return canvasToBlob(canvas, 'image/png')
    })
  }

  return (
    <ToolWorkspace
      tool={tool}
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceImage?.src ?? null}
          label={processedUrl ? '调整后' : '原图预览'}
        />
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Label>宽度：{width}px</Label>
          <Slider
            min={1}
            max={4096}
            value={[width]}
            onValueChange={([v]) => handleWidth(v)}
            disabled={!sourceImage}
          />
        </div>
        <div className="flex flex-col gap-3">
          <Label>高度：{height}px</Label>
          <Slider
            min={1}
            max={4096}
            value={[height]}
            onValueChange={([v]) => handleHeight(v)}
            disabled={!sourceImage}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={lockRatio}
            onChange={(e) => setLockRatio(e.target.checked)}
          />
          锁定宽高比
        </label>
        <Button onClick={handleProcess} disabled={!sourceImage}>
          应用调整
        </Button>
      </div>
    </ToolWorkspace>
  )
}
