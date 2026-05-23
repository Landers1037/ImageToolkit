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
import {
  applyImageFilters,
  DEFAULT_ADJUSTMENTS,
  FILTER_PRESET_LABELS,
  type FilterAdjustments,
  type FilterPreset,
} from '@/lib/image/filters'
import { canvasToBlob } from '@/lib/image/export'

const PRESETS = Object.keys(FILTER_PRESET_LABELS) as FilterPreset[]

export function FiltersTool() {
  const tool = getToolById('filters')!
  const { sourceImage, processedUrl, sourceUrl, run } = useImageProcessor()
  const [preset, setPreset] = useState<FilterPreset>('none')
  const [adj, setAdj] = useState<FilterAdjustments>({ ...DEFAULT_ADJUSTMENTS })

  const handleProcess = () => {
    if (!sourceImage) return
    void run(async () => {
      const canvas = applyImageFilters(sourceImage, adj, preset)
      return canvasToBlob(canvas, 'image/png')
    }, { successMessage: '滤镜已应用' })
  }

  const resetAdjustments = () => setAdj({ ...DEFAULT_ADJUSTMENTS })

  return (
    <ToolWorkspace
      tool={tool}
      mime="image/png"
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceUrl}
          label={processedUrl ? '调整后' : '原图预览'}
        />
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label>预设滤镜</Label>
          <Select value={preset} onValueChange={(v) => setPreset(v as FilterPreset)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRESETS.map((p) => (
                <SelectItem key={p} value={p}>
                  {FILTER_PRESET_LABELS[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-4">
          <Label>手动调节</Label>
          <div className="flex flex-col gap-3">
            <Label className="text-xs text-muted-foreground">
              亮度 {adj.brightness}%
            </Label>
            <Slider
              min={0}
              max={200}
              value={[adj.brightness]}
              onValueChange={([v]) => setAdj((a) => ({ ...a, brightness: v }))}
            />
          </div>
          <div className="flex flex-col gap-3">
            <Label className="text-xs text-muted-foreground">
              对比度 {adj.contrast}%
            </Label>
            <Slider
              min={0}
              max={200}
              value={[adj.contrast]}
              onValueChange={([v]) => setAdj((a) => ({ ...a, contrast: v }))}
            />
          </div>
          <div className="flex flex-col gap-3">
            <Label className="text-xs text-muted-foreground">
              饱和度 {adj.saturation}%
            </Label>
            <Slider
              min={0}
              max={200}
              value={[adj.saturation]}
              onValueChange={([v]) => setAdj((a) => ({ ...a, saturation: v }))}
            />
          </div>
          <div className="flex flex-col gap-3">
            <Label className="text-xs text-muted-foreground">
              模糊 {adj.blur}px
            </Label>
            <Slider
              min={0}
              max={20}
              value={[adj.blur]}
              onValueChange={([v]) => setAdj((a) => ({ ...a, blur: v }))}
            />
          </div>
          <div className="flex flex-col gap-3">
            <Label className="text-xs text-muted-foreground">
              色相 {adj.hueRotate}°
            </Label>
            <Slider
              min={-180}
              max={180}
              value={[adj.hueRotate]}
              onValueChange={([v]) => setAdj((a) => ({ ...a, hueRotate: v }))}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={resetAdjustments}>
            重置参数
          </Button>
          <Button onClick={handleProcess} disabled={!sourceImage}>
            应用滤镜
          </Button>
        </div>
      </div>
    </ToolWorkspace>
  )
}
