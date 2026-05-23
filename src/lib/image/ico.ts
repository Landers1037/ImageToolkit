import { canvasToBlob } from './export'

export const ICO_SIZES = [16, 32, 48, 64, 128, 256] as const

function renderSquareIcon(image: HTMLImageElement, size: number): HTMLCanvasElement {
  const srcW = image.naturalWidth
  const srcH = image.naturalHeight
  const side = Math.min(srcW, srcH)
  const sx = (srcW - side) / 2
  const sy = (srcH - side) / 2
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(image, sx, sy, side, side, 0, 0, size, size)
  return canvas
}

/** 将 PNG 缓冲区打包为 ICO（内嵌 PNG，Vista+） */
function encodeIcoPng(images: { width: number; height: number; data: Uint8Array }[]): Uint8Array {
  const count = images.length
  const headerSize = 6
  const dirSize = 16 * count
  let offset = headerSize + dirSize
  const chunks: Uint8Array[] = []

  const header = new ArrayBuffer(headerSize)
  const hv = new DataView(header)
  hv.setUint16(0, 0, true)
  hv.setUint16(2, 1, true)
  hv.setUint16(4, count, true)
  chunks.push(new Uint8Array(header))

  for (const img of images) {
    const entry = new ArrayBuffer(16)
    const ev = new DataView(entry)
    ev.setUint8(0, img.width >= 256 ? 0 : img.width)
    ev.setUint8(1, img.height >= 256 ? 0 : img.height)
    ev.setUint8(2, 0)
    ev.setUint8(3, 0)
    ev.setUint16(4, 1, true)
    ev.setUint16(6, 32, true)
    ev.setUint32(8, img.data.length, true)
    ev.setUint32(12, offset, true)
    chunks.push(new Uint8Array(entry))
    offset += img.data.length
  }

  for (const img of images) {
    chunks.push(img.data)
  }

  const total = chunks.reduce((n, c) => n + c.length, 0)
  const out = new Uint8Array(total)
  let pos = 0
  for (const c of chunks) {
    out.set(c, pos)
    pos += c.length
  }
  return out
}

export async function imageToIco(
  image: HTMLImageElement,
  sizes: readonly number[] = ICO_SIZES,
): Promise<Blob> {
  const pngImages: { width: number; height: number; data: Uint8Array }[] = []

  for (const size of sizes) {
    const canvas = renderSquareIcon(image, size)
    const blob = await canvasToBlob(canvas, 'image/png')
    const data = new Uint8Array(await blob.arrayBuffer())
    pngImages.push({ width: size, height: size, data })
  }

  const icoBytes = encodeIcoPng(pngImages)
  return new Blob([new Uint8Array(icoBytes)], { type: 'image/x-icon' })
}
