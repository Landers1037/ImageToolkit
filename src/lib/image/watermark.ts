import { createCanvas } from './canvas'

export type WatermarkPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

export type WatermarkOptions = {
  type: 'text' | 'image'
  text?: string
  watermarkImage?: HTMLImageElement
  opacity: number
  fontSize?: number
  fontFamily?: string
  color?: string
  position: WatermarkPosition
  padding?: number
}

function getPosition(
  position: WatermarkPosition,
  canvasW: number,
  canvasH: number,
  markW: number,
  markH: number,
  padding: number,
): { x: number; y: number } {
  const positions: Record<WatermarkPosition, { x: number; y: number }> = {
    'top-left': { x: padding, y: padding },
    'top-center': { x: (canvasW - markW) / 2, y: padding },
    'top-right': { x: canvasW - markW - padding, y: padding },
    'center-left': { x: padding, y: (canvasH - markH) / 2 },
    center: { x: (canvasW - markW) / 2, y: (canvasH - markH) / 2 },
    'center-right': {
      x: canvasW - markW - padding,
      y: (canvasH - markH) / 2,
    },
    'bottom-left': { x: padding, y: canvasH - markH - padding },
    'bottom-center': {
      x: (canvasW - markW) / 2,
      y: canvasH - markH - padding,
    },
    'bottom-right': {
      x: canvasW - markW - padding,
      y: canvasH - markH - padding,
    },
  }
  return positions[position]
}

export function applyWatermark(
  image: HTMLImageElement,
  options: WatermarkOptions,
): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(image.naturalWidth, image.naturalHeight)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)

  const padding = options.padding ?? Math.round(Math.min(canvas.width, canvas.height) * 0.03)
  ctx.globalAlpha = options.opacity

  if (options.type === 'text' && options.text?.trim()) {
    const fontSize =
      options.fontSize ?? Math.max(14, Math.round(canvas.width * 0.04))
    ctx.font = `600 ${fontSize}px ${options.fontFamily ?? 'Manrope, sans-serif'}`
    ctx.fillStyle = options.color ?? '#ffffff'
    ctx.textBaseline = 'top'
    const metrics = ctx.measureText(options.text)
    const textW = metrics.width
    const textH = fontSize * 1.2
    const { x, y } = getPosition(
      options.position,
      canvas.width,
      canvas.height,
      textW,
      textH,
      padding,
    )
    ctx.shadowColor = 'rgba(0,0,0,0.45)'
    ctx.shadowBlur = 4
    ctx.fillText(options.text, x, y)
    ctx.shadowBlur = 0
  } else if (options.type === 'image' && options.watermarkImage) {
    const wm = options.watermarkImage
    const maxW = canvas.width * 0.35
    const scale = Math.min(1, maxW / wm.naturalWidth)
    const markW = wm.naturalWidth * scale
    const markH = wm.naturalHeight * scale
    const { x, y } = getPosition(
      options.position,
      canvas.width,
      canvas.height,
      markW,
      markH,
      padding,
    )
    ctx.drawImage(wm, x, y, markW, markH)
  }

  ctx.globalAlpha = 1
  return canvas
}
