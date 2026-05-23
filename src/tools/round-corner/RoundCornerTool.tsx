import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageProcessor } from '@/hooks/useImageProcessor'
import { applyRoundCorners, getMaxRoundRadius } from '@/lib/image/canvas'
import { canvasToBlob } from '@/lib/image/export'

export function RoundCornerTool() {
  const tool = getToolById('round-corner')!
  const { sourceImage, processedUrl, run, clearResult } = useImageProcessor()
  const [radius, setRadius] = useState(24)

  const maxRadius = useMemo(() => {
    if (!sourceImage) return 200
    return getMaxRoundRadius(sourceImage.naturalWidth, sourceImage.naturalHeight)
  }, [sourceImage])

  const isCircle = radius >= maxRadius

  useEffect(() => {
    if (!sourceImage) return
    const max = getMaxRoundRadius(
      sourceImage.naturalWidth,
      sourceImage.naturalHeight,
    )
    setRadius((r) => Math.min(r, max))
    clearResult()
  }, [sourceImage, clearResult])

  const handleProcess = () => {
    if (!sourceImage) return
    void run(async () => {
      const canvas = applyRoundCorners(sourceImage, radius)
      return canvasToBlob(canvas, 'image/png')
    }, { successMessage: isCircle ? '已裁切为圆形' : '圆角已应用' })
  }

  return (
    <ToolWorkspace
      tool={tool}
      mime="image/png"
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceImage?.src ?? null}
          label={processedUrl ? (isCircle ? '圆形' : '圆角效果') : '原图预览'}
        />
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label>
              {isCircle ? '圆形（最大半径）' : `圆角半径：${radius}px`}
            </Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!sourceImage || isCircle}
              onClick={() => setRadius(maxRadius)}
            >
              设为圆形
            </Button>
          </div>
          <Slider
            min={0}
            max={maxRadius}
            value={[radius]}
            onValueChange={([v]) => setRadius(v)}
            disabled={!sourceImage}
          />
          <p className="text-xs text-muted-foreground">
            滑块拉至最右即为正圆
            {sourceImage &&
              sourceImage.naturalWidth !== sourceImage.naturalHeight &&
              '（非正方形将自动居中裁切）'}
          </p>
        </div>
        <Button onClick={handleProcess} disabled={!sourceImage}>
          应用{isCircle ? '圆形' : '圆角'}
        </Button>
      </div>
    </ToolWorkspace>
  )
}
