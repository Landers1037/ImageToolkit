import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageProcessor } from '@/hooks/useImageProcessor'
import type { ImageFormat } from '@/lib/image/canvas'
import { drawImageToCanvas } from '@/lib/image/canvas'
import { canvasToBlob } from '@/lib/image/export'
import { imageToIco } from '@/lib/image/ico'

type OutputFormat = ImageFormat | 'ico'

const FORMATS: { value: OutputFormat; label: string }[] = [
  { value: 'image/png', label: 'PNG' },
  { value: 'image/jpeg', label: 'JPEG' },
  { value: 'image/webp', label: 'WebP' },
  { value: 'ico', label: 'ICO 图标（含 16–256px 多尺寸）' },
]

export function ConvertTool() {
  const tool = getToolById('convert')!
  const { sourceImage, processedUrl, sourceUrl, run } = useImageProcessor()
  const [format, setFormat] = useState<OutputFormat>('image/png')
  const [quality, setQuality] = useState(92)

  const handleProcess = () => {
    if (!sourceImage) return
    void run(async () => {
      if (format === 'ico') {
        return imageToIco(sourceImage)
      }
      const canvas = drawImageToCanvas(
        sourceImage,
        sourceImage.naturalWidth,
        sourceImage.naturalHeight,
      )
      return canvasToBlob(canvas, format, quality / 100)
    }, {
      successMessage: format === 'ico' ? 'ICO 已生成' : '格式转换完成',
    })
  }

  const mime = format === 'ico' ? 'image/png' : format

  return (
    <ToolWorkspace
      tool={tool}
      mime={mime}
      downloadExt={format === 'ico' ? 'ico' : undefined}
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceUrl}
          label={processedUrl ? '转换后' : '原图预览'}
        />
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label>目标格式</Label>
          <Select
            value={format}
            onValueChange={(v) => setFormat(v as OutputFormat)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FORMATS.map((f) => (
                <SelectItem key={f.value} value={f.value}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {format === 'ico' && (
          <p className="text-xs text-muted-foreground">
            ICO 将自动居中裁切为正方形，并打包 16、32、48、64、128、256
            像素等多档尺寸，适用于 favicon 与桌面图标。
          </p>
        )}
        {format !== 'image/png' && format !== 'ico' && (
          <div className="flex flex-col gap-3">
            <Label>质量：{quality}%</Label>
            <Slider
              min={10}
              max={100}
              value={[quality]}
              onValueChange={([v]) => setQuality(v)}
            />
          </div>
        )}
        <Button onClick={handleProcess} disabled={!sourceImage}>
          {format === 'ico' ? '生成 ICO' : '转换格式'}
        </Button>
      </div>
    </ToolWorkspace>
  )
}
