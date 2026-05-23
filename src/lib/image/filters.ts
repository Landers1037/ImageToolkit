import { createCanvas } from './canvas'

export type FilterPreset =
  | 'none'
  | 'grayscale'
  | 'sepia'
  | 'vintage'
  | 'cool'
  | 'warm'
  | 'dramatic'
  | 'fade'
  | 'invert'

export type FilterAdjustments = {
  brightness: number
  contrast: number
  saturation: number
  blur: number
  hueRotate: number
}

export const DEFAULT_ADJUSTMENTS: FilterAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  hueRotate: 0,
}

const PRESET_FILTERS: Record<FilterPreset, string> = {
  none: '',
  grayscale: 'grayscale(100%)',
  sepia: 'sepia(85%)',
  vintage: 'sepia(40%) contrast(105%) brightness(108%) saturate(80%)',
  cool: 'saturate(88%) hue-rotate(12deg) brightness(102%)',
  warm: 'sepia(25%) saturate(115%) hue-rotate(-12deg) brightness(102%)',
  dramatic: 'contrast(135%) saturate(108%) brightness(94%)',
  fade: 'contrast(88%) brightness(112%) saturate(75%)',
  invert: 'invert(100%)',
}

export const FILTER_PRESET_LABELS: Record<FilterPreset, string> = {
  none: '无',
  grayscale: '黑白',
  sepia: '怀旧棕',
  vintage: '复古',
  cool: '冷色',
  warm: '暖色',
  dramatic: '戏剧',
  fade: '褪色',
  invert: '反色',
}

function buildFilterString(
  preset: FilterPreset,
  adjustments: FilterAdjustments,
): string {
  const parts = [
    PRESET_FILTERS[preset],
    `brightness(${adjustments.brightness}%)`,
    `contrast(${adjustments.contrast}%)`,
    `saturate(${adjustments.saturation}%)`,
    adjustments.blur > 0 ? `blur(${adjustments.blur}px)` : '',
    adjustments.hueRotate !== 0
      ? `hue-rotate(${adjustments.hueRotate}deg)`
      : '',
  ].filter(Boolean)
  return parts.join(' ').trim() || 'none'
}

export function applyImageFilters(
  image: HTMLImageElement,
  adjustments: FilterAdjustments,
  preset: FilterPreset = 'none',
): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(image.naturalWidth, image.naturalHeight)
  ctx.filter = buildFilterString(preset, adjustments)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  ctx.filter = 'none'
  return canvas
}
