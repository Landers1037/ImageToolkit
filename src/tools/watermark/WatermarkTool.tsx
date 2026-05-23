import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageProcessor } from '@/hooks/useImageProcessor'
import {
  applyWatermark,
  type WatermarkPosition,
} from '@/lib/image/watermark'
import { canvasToBlob } from '@/lib/image/export'

const POSITIONS: { value: WatermarkPosition; label: string }[] = [
  { value: 'top-left', label: '左上' },
  { value: 'top-center', label: '上中' },
  { value: 'top-right', label: '右上' },
  { value: 'center-left', label: '左中' },
  { value: 'center', label: '居中' },
  { value: 'center-right', label: '右中' },
  { value: 'bottom-left', label: '左下' },
  { value: 'bottom-center', label: '下中' },
  { value: 'bottom-right', label: '右下' },
]

export function WatermarkTool() {
  const tool = getToolById('watermark')!
  const { sourceImage, processedUrl, sourceUrl, run } = useImageProcessor()
  const wmInputRef = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<'text' | 'image'>('text')
  const [text, setText] = useState('ImageToolkit')
  const [fontSize, setFontSize] = useState(32)
  const [color, setColor] = useState('#ffffff')
  const [opacity, setOpacity] = useState(0.75)
  const [position, setPosition] = useState<WatermarkPosition>('bottom-right')
  const [wmImage, setWmImage] = useState<HTMLImageElement | null>(null)

  const loadWatermarkImage = (file: File) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      setWmImage(img)
    }
    img.src = url
  }

  const handleProcess = () => {
    if (!sourceImage) return
    if (mode === 'image' && !wmImage) return
    void run(async () => {
      const canvas = applyWatermark(sourceImage, {
        type: mode,
        text: mode === 'text' ? text : undefined,
        watermarkImage: mode === 'image' ? wmImage ?? undefined : undefined,
        opacity,
        fontSize,
        color,
        position,
      })
      return canvasToBlob(canvas, 'image/png')
    }, { successMessage: '水印已添加' })
  }

  return (
    <ToolWorkspace
      tool={tool}
      mime="image/png"
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceUrl}
          label={processedUrl ? '添加水印后' : '原图预览'}
        />
      }
    >
      <div className="flex flex-col gap-6">
        <Tabs value={mode} onValueChange={(v) => setMode(v as 'text' | 'image')}>
          <TabsList className="w-full">
            <TabsTrigger value="text" className="flex-1">
              文字水印
            </TabsTrigger>
            <TabsTrigger value="image" className="flex-1">
              图片水印
            </TabsTrigger>
          </TabsList>
          <TabsContent value="text" className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>水印文字</Label>
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="输入水印文字"
              />
            </div>
            <div className="flex flex-col gap-3">
              <Label>字号：{fontSize}px</Label>
              <Slider
                min={12}
                max={120}
                value={[fontSize]}
                onValueChange={([v]) => setFontSize(v)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>文字颜色</Label>
              <Input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-full cursor-pointer"
              />
            </div>
          </TabsContent>
          <TabsContent value="image" className="mt-4 flex flex-col gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => wmInputRef.current?.click()}
            >
              选择水印图片
            </Button>
            <input
              ref={wmInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) loadWatermarkImage(f)
              }}
            />
            {wmImage && (
              <img
                src={wmImage.src}
                alt="水印"
                className="max-h-24 rounded-lg border border-white/10 object-contain"
              />
            )}
          </TabsContent>
        </Tabs>

        <div className="flex flex-col gap-2">
          <Label>位置</Label>
          <Select
            value={position}
            onValueChange={(v) => setPosition(v as WatermarkPosition)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {POSITIONS.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-3">
          <Label>不透明度：{Math.round(opacity * 100)}%</Label>
          <Slider
            min={10}
            max={100}
            value={[Math.round(opacity * 100)]}
            onValueChange={([v]) => setOpacity(v / 100)}
          />
        </div>

        <Button
          onClick={handleProcess}
          disabled={!sourceImage || (mode === 'image' && !wmImage)}
        >
          添加水印
        </Button>
      </div>
    </ToolWorkspace>
  )
}
