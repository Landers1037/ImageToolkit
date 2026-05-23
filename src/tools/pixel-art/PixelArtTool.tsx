import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageProcessor } from '@/hooks/useImageProcessor'
import {
  applyPixelArt,
  getDefaultPixelSize,
} from '@/lib/image/pixelArt'
import { canvasToBlob } from '@/lib/image/export'

export function PixelArtTool() {
  const tool = getToolById('pixel-art')!
  const { sourceImage, sourceUrl, processedUrl, run, clearResult } =
    useImageProcessor()
  const [pixelWidth, setPixelWidth] = useState(64)
  const [pixelHeight, setPixelHeight] = useState(64)
  const [lockRatio, setLockRatio] = useState(true)

  const maxPixelWidth = sourceImage?.naturalWidth ?? 512
  const maxPixelHeight = sourceImage?.naturalHeight ?? 512

  const ratio = useMemo(() => {
    if (!sourceImage) return 1
    return sourceImage.naturalWidth / sourceImage.naturalHeight
  }, [sourceImage])

  useEffect(() => {
    if (!sourceImage) return
    const defaults = getDefaultPixelSize(
      sourceImage.naturalWidth,
      sourceImage.naturalHeight,
    )
    setPixelWidth(defaults.width)
    setPixelHeight(defaults.height)
    clearResult()
  }, [sourceImage, clearResult])

  const setWidth = (w: number) => {
    const clamped = Math.max(1, Math.min(maxPixelWidth, Math.round(w)))
    setPixelWidth(clamped)
    if (lockRatio) setPixelHeight(Math.max(1, Math.round(clamped / ratio)))
  }

  const setHeight = (h: number) => {
    const clamped = Math.max(1, Math.min(maxPixelHeight, Math.round(h)))
    setPixelHeight(clamped)
    if (lockRatio) setPixelWidth(Math.max(1, Math.round(clamped * ratio)))
  }

  const handleProcess = () => {
    if (!sourceImage) return
    void run(async () => {
      const canvas = applyPixelArt(sourceImage, pixelWidth, pixelHeight)
      return canvasToBlob(canvas, 'image/png')
    }, { successMessage: '像素画已生成' })
  }

  return (
    <ToolWorkspace
      tool={tool}
      mime="image/png"
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceUrl}
          label={processedUrl ? '像素画效果' : '原图预览'}
        />
      }
    >
      <div className="flex flex-col gap-6">
        <p className="text-sm text-muted-foreground">
          将图片缩小到指定像素分辨率，再以最近邻插值放大，呈现块状像素风格。数值越小，颗粒感越强。
        </p>

        <div className="flex flex-col gap-3">
          <Label>像素宽度：{pixelWidth}px</Label>
          <Slider
            min={1}
            max={Math.min(maxPixelWidth, 256)}
            value={[pixelWidth]}
            onValueChange={([v]) => setWidth(v)}
            disabled={!sourceImage}
          />
          <Input
            type="number"
            min={1}
            max={maxPixelWidth}
            value={pixelWidth}
            onChange={(e) => setWidth(Number(e.target.value))}
            disabled={!sourceImage}
          />
        </div>

        <div className="flex flex-col gap-3">
          <Label>像素高度：{pixelHeight}px</Label>
          <Slider
            min={1}
            max={Math.min(maxPixelHeight, 256)}
            value={[pixelHeight]}
            onValueChange={([v]) => setHeight(v)}
            disabled={!sourceImage}
          />
          <Input
            type="number"
            min={1}
            max={maxPixelHeight}
            value={pixelHeight}
            onChange={(e) => setHeight(Number(e.target.value))}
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

        <p className="text-xs text-muted-foreground">
          输出尺寸保持原图大小（{sourceImage?.naturalWidth ?? '—'} ×{' '}
          {sourceImage?.naturalHeight ?? '—'} px），仅改变像素块粒度
        </p>

        <Button onClick={handleProcess} disabled={!sourceImage}>
          生成像素画
        </Button>
      </div>
    </ToolWorkspace>
  )
}
