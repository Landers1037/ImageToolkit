import { useState } from 'react'
import { Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageStore } from '@/store/imageStore'
import {
  formatBase64Size,
  imageToBase64,
  type Base64Format,
} from '@/lib/image/base64'
import type { ImageFormat } from '@/lib/image/canvas'
import { copyToClipboard } from '@/lib/image/colorExtract'
import { cn } from '@/lib/utils'

const FORMATS: { value: ImageFormat; label: string }[] = [
  { value: 'image/png', label: 'PNG' },
  { value: 'image/jpeg', label: 'JPEG' },
  { value: 'image/webp', label: 'WebP' },
]

export function Base64Tool() {
  const tool = getToolById('base64')!
  const sourceImage = useImageStore((s) => s.sourceImage)
  const sourceUrl = useImageStore((s) => s.sourceUrl)
  const isProcessing = useImageStore((s) => s.isProcessing)
  const setProcessing = useImageStore((s) => s.setProcessing)
  const [mime, setMime] = useState<ImageFormat>('image/png')
  const [outputFormat, setOutputFormat] = useState<Base64Format>('data-url')
  const [quality, setQuality] = useState(92)
  const [result, setResult] = useState('')

  const handleConvert = async () => {
    if (!sourceImage) {
      toast.error('请先上传图片')
      return
    }
    setProcessing(true, '编码中…')
    try {
      const base64 = await imageToBase64(
        sourceImage,
        mime,
        quality / 100,
        outputFormat,
      )
      setResult(base64)
      toast.success('Base64 编码完成')
    } catch {
      toast.error('编码失败，请重试')
    } finally {
      setProcessing(false)
    }
  }

  const handleCopy = async () => {
    if (!result) return
    await copyToClipboard(result)
    toast.success('已复制到剪贴板')
  }

  return (
    <ToolWorkspace
      tool={tool}
      showDownload={false}
      preview={<ImageCanvasPreview imageUrl={sourceUrl} label="原图预览" />}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label>输出格式</Label>
          <Select value={mime} onValueChange={(v) => setMime(v as ImageFormat)}>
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
        <div className="flex flex-col gap-2">
          <Label>编码类型</Label>
          <Select
            value={outputFormat}
            onValueChange={(v) => setOutputFormat(v as Base64Format)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="data-url">Data URL（含 data:image/… 前缀）</SelectItem>
              <SelectItem value="raw">纯 Base64 字符串</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {mime !== 'image/png' && (
          <div className="flex flex-col gap-2">
            <Label>JPEG/WebP 质量：{quality}%</Label>
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        )}
        <Button onClick={() => void handleConvert()} disabled={!sourceImage || isProcessing}>
          {isProcessing ? '编码中…' : '转为 Base64'}
        </Button>

        {result && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label>编码结果</Label>
              <span className="text-xs text-muted-foreground">
                约 {formatBase64Size(result.length)} · {result.length} 字符
              </span>
            </div>
            <textarea
              readOnly
              value={result}
              rows={8}
              className={cn(
                'w-full resize-y rounded-lg border border-input bg-black/25 p-3 font-mono text-xs leading-relaxed',
                'text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              )}
            />
            <Button variant="outline" onClick={() => void handleCopy()}>
              <Copy data-icon="inline-start" />
              复制
            </Button>
          </div>
        )}
      </div>
    </ToolWorkspace>
  )
}
