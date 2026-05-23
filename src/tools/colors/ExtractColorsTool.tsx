import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageStore } from '@/store/imageStore'
import {
  copyToClipboard,
  extractColorsFromImage,
  type ExtractedColors,
} from '@/lib/image/colorExtract'

export function ExtractColorsTool() {
  const tool = getToolById('colors')!
  const sourceImage = useImageStore((s) => s.sourceImage)
  const sourceUrl = useImageStore((s) => s.sourceUrl)
  const [colors, setColors] = useState<ExtractedColors | null>(null)

  const handleExtract = () => {
    if (!sourceImage) {
      toast.error('请先上传图片')
      return
    }
    try {
      const result = extractColorsFromImage(sourceImage)
      setColors(result)
      toast.success('色彩提取完成')
    } catch {
      toast.error('色彩提取失败，请换一张图片重试')
    }
  }

  const copyColor = async (hex: string) => {
    await copyToClipboard(hex)
    toast.success(`已复制 ${hex}`)
  }

  return (
    <ToolWorkspace
      tool={tool}
      showDownload={false}
      preview={
        <ImageCanvasPreview imageUrl={sourceUrl} label="原图预览" />
      }
    >
      <div className="flex flex-col gap-6">
        <p className="text-sm text-muted-foreground">
          从图片中提取主色与调色板，点击色块复制 HEX 色值。
        </p>
        <Button onClick={handleExtract} disabled={!sourceImage}>
          提取色彩
        </Button>
        {colors && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">主色</p>
              <button
                type="button"
                className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-white/5"
                onClick={() => void copyColor(colors.dominant)}
              >
                <span
                  className="size-10 rounded-lg border border-white/20"
                  style={{ backgroundColor: colors.dominant }}
                />
                <Badge variant="secondary">{colors.dominant}</Badge>
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">调色板</p>
              <div className="flex flex-wrap gap-2">
                {colors.palette.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    title={hex}
                    className="size-12 rounded-lg border border-white/20 transition-transform hover:scale-110"
                    style={{ backgroundColor: hex }}
                    onClick={() => void copyColor(hex)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolWorkspace>
  )
}
