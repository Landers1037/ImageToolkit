import { useCallback, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import 'react-easy-crop/react-easy-crop.css'
import { Button } from '@/components/ui/button'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageProcessor } from '@/hooks/useImageProcessor'
import { getCroppedCanvas } from '@/lib/image/cropUtils'
import { canvasToBlob } from '@/lib/image/export'
import { GlassCard } from '@/components/layout/GlassCard'

export function CropTool() {
  const tool = getToolById('crop')!
  const { sourceUrl, processedUrl, run } = useImageProcessor()
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)

  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels)
  }, [])

  const handleProcess = () => {
    if (!sourceUrl || !croppedAreaPixels) return
    void run(async () => {
      const canvas = await getCroppedCanvas(sourceUrl, croppedAreaPixels)
      return canvasToBlob(canvas, 'image/png')
    }, { successMessage: '裁剪完成' })
  }

  return (
    <ToolWorkspace
      tool={tool}
      mime="image/png"
      preview={
        <ImageCanvasPreview
          imageUrl={processedUrl ?? sourceUrl}
          label={processedUrl ? '裁剪结果' : '原图预览'}
        />
      }
    >
      <div className="flex flex-col gap-6">
        {sourceUrl ? (
          <GlassCard className="relative h-[320px] overflow-hidden p-0">
            <Cropper
              image={sourceUrl}
              crop={crop}
              zoom={zoom}
              aspect={undefined}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </GlassCard>
        ) : (
          <p className="text-sm text-muted-foreground">请先上传图片</p>
        )}
        <div className="flex flex-col gap-3">
          <label className="text-sm">
            缩放：{zoom.toFixed(1)}x
            <input
              type="range"
              min={1}
              max={3}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="mt-2 w-full"
              disabled={!sourceUrl}
            />
          </label>
        </div>
        <Button onClick={handleProcess} disabled={!sourceUrl || !croppedAreaPixels}>
          应用裁剪
        </Button>
      </div>
    </ToolWorkspace>
  )
}
