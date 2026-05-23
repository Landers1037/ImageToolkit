import type { ImageFormat } from './canvas'
import { getExtension } from './canvas'

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: ImageFormat = 'image/png',
  quality = 0.92,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('导出失败'))
      },
      mime,
      mime === 'image/png' ? undefined : quality,
    )
  })
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function defaultFilename(
  baseName: string,
  mime: ImageFormat | 'ico',
  suffix = 'processed',
): string {
  const name = baseName.replace(/\.[^.]+$/, '')
  const ext = mime === 'ico' ? 'ico' : getExtension(mime)
  return `${name}-${suffix}.${ext}`
}
