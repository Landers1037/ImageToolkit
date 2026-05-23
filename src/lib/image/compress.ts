import type { ImageFormat } from './canvas'
import { clampDimensions, drawImageToCanvas } from './canvas'
import { canvasToBlob } from './export'

export type CompressOptions = {
  maxWidth?: number
  maxHeight?: number
  quality: number
  format: ImageFormat
}

export function getCompressedDimensions(
  width: number,
  height: number,
  maxWidth?: number,
  maxHeight?: number,
): { width: number; height: number } {
  let w = width
  let h = height
  if (maxWidth && w > maxWidth) {
    h = Math.round((h * maxWidth) / w)
    w = maxWidth
  }
  if (maxHeight && h > maxHeight) {
    w = Math.round((w * maxHeight) / h)
    h = maxHeight
  }
  return clampDimensions(w, h)
}

export async function compressImage(
  image: HTMLImageElement,
  options: CompressOptions,
): Promise<{ canvas: HTMLCanvasElement; blob: Blob }> {
  const { width, height } = getCompressedDimensions(
    image.naturalWidth,
    image.naturalHeight,
    options.maxWidth,
    options.maxHeight,
  )
  const canvas = drawImageToCanvas(image, width, height)
  const blob = await canvasToBlob(canvas, options.format, options.quality)
  return { canvas, blob }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
