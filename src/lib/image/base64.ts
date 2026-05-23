import type { ImageFormat } from './canvas'
import { drawImageToCanvas } from './canvas'
import { canvasToBlob } from './export'

export type Base64Format = 'data-url' | 'raw'

export async function imageToBase64(
  image: HTMLImageElement,
  mime: ImageFormat = 'image/png',
  quality = 0.92,
  format: Base64Format = 'data-url',
): Promise<string> {
  const canvas = drawImageToCanvas(
    image,
    image.naturalWidth,
    image.naturalHeight,
  )
  const blob = await canvasToBlob(canvas, mime, quality)
  const dataUrl = await blobToDataUrl(blob)
  if (format === 'data-url') return dataUrl
  const comma = dataUrl.indexOf(',')
  return comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsDataURL(blob)
  })
}

export function formatBase64Size(charCount: number): string {
  const bytes = Math.ceil((charCount * 3) / 4)
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
