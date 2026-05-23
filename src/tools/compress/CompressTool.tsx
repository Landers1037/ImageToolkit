import { useEffect, useState } from 'react'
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
import {
  compressImage,
  formatFileSize,
  getCompressedDimensions,
} from '@/lib/image/compress'
import { useImageStore } from '@/store/imageStore'

const FORMATS: { value: ImageFormat; label: string }[] = [
  { value: 'image/jpeg', label: 'JPEG（体积更小）' },
  { value: 'image/webp', label: 'WebP' },
  { value: 'image/png', label: 'PNG' },
]

export function CompressTool() {
  const tool = getToolById('compress')!
  const sourceFile = useImageStore((s) => s.sourceFile)
  const { sourceImage, processedUrl, sourceUrl, run, clearResult } =
    useImageProcessor()
  const [format, setFormat] = useState<ImageFormat>('image/jpeg')
  const [quality, setQuality] = useState(80)
  const [maxEdge, setMaxEdge] = useState(1920)
  const [resultSize, setResultSize] = useState<number | null>(null)

  useEffect(() => {
    if (sourceImage) {
      const long = Math.max(sourceImage.naturalWidth, sourceImage.naturalHeight)
      setMaxEdge(Math.min(long, 4096))
      clearResult()
      setResultSize(null)
    }
  }, [sourceImage, clearResult])

  const outputDims = sourceImage
    ? getCompressedDimensions(
        sourceImage.naturalWidth,
        sourceImage.naturalHeight,
        maxEdge,
        maxEdge,
      )
    : null

  const handleCompress = () => {
    if (!sourceImage) return
    void run(
      async () => {
        const { blob } = await compressImage(sourceImage, {
          maxWidth: maxEdge,
          maxHeight: maxEdge,
          quality: quality / 100,
          format,
        })
        setResultSize(blob.size)
        return blob
      },
      { successMessage: '压缩完成' },
    )
  }

  return (
    <ToolWorkspace
      tool={tool}
      mime={format}
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceUrl}
          label={processedUrl ? '压缩后' : '原图预览'}
        />
      }
    >
      <div className="flex flex-col gap-6">
        {sourceFile && (
          <p className="rounded-lg border border-white/8 bg-black/20 px-3 py-2 text-sm text-muted-foreground">
            原文件约 {formatFileSize(sourceFile.size)}
            {outputDims && (
              <>
                {' '}
                → 输出约 {outputDims.width} × {outputDims.height} px
              </>
            )}
            {resultSize != null && (
              <>
                {' '}
                · 压缩后约 {formatFileSize(resultSize)}
              </>
            )}
          </p>
        )}

        <div className="flex flex-col gap-2">
          <Label>输出格式</Label>
          <Select value={format} onValueChange={(v) => setFormat(v as ImageFormat)}>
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

        <div className="flex flex-col gap-3">
          <Label>最长边：{maxEdge}px</Label>
          <Slider
            min={320}
            max={sourceImage ? Math.max(320, Math.max(sourceImage.naturalWidth, sourceImage.naturalHeight)) : 4096}
            step={10}
            value={[maxEdge]}
            onValueChange={([v]) => setMaxEdge(v)}
            disabled={!sourceImage}
          />
        </div>

        {format !== 'image/png' && (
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

        <Button onClick={handleCompress} disabled={!sourceImage}>
          压缩图片
        </Button>
      </div>
    </ToolWorkspace>
  )
}
