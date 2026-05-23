import { createCanvas } from './canvas'

export function getDefaultPixelSize(
  width: number,
  height: number,
): { width: number; height: number } {
  const longEdge = Math.max(width, height)
  const target = Math.min(64, Math.max(8, Math.round(longEdge / 16)))
  const ratio = width / height
  if (width >= height) {
    return {
      width: target,
      height: Math.max(1, Math.round(target / ratio)),
    }
  }
  return {
    width: Math.max(1, Math.round(target * ratio)),
    height: target,
  }
}

/** 先缩小到像素分辨率，再最近邻放大到原图尺寸，得到像素画效果 */
export function applyPixelArt(
  image: HTMLImageElement,
  pixelWidth: number,
  pixelHeight: number,
): HTMLCanvasElement {
  const outW = image.naturalWidth
  const outH = image.naturalHeight
  const pw = Math.max(1, Math.round(pixelWidth))
  const ph = Math.max(1, Math.round(pixelHeight))

  const { canvas: small, ctx: sctx } = createCanvas(pw, ph)
  sctx.imageSmoothingEnabled = false
  sctx.drawImage(image, 0, 0, pw, ph)

  const { canvas: large, ctx: lctx } = createCanvas(outW, outH)
  lctx.imageSmoothingEnabled = false
  lctx.drawImage(small, 0, 0, outW, outH)

  return large
}
