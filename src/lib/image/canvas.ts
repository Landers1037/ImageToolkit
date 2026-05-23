export const MAX_DIMENSION = 4096

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('图片加载失败'))
    }
    img.src = url
  })
}

export function clampDimensions(
  width: number,
  height: number,
  max = MAX_DIMENSION,
): { width: number; height: number } {
  if (width <= max && height <= max) return { width, height }
  const ratio = Math.min(max / width, max / height)
  return {
    width: Math.round(width * ratio),
    height: Math.round(height * ratio),
  }
}

export function createCanvas(
  width: number,
  height: number,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas')
  const { width: w, height: h } = clampDimensions(width, height)
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('无法创建 Canvas 上下文')
  return { canvas, ctx }
}

export function drawImageToCanvas(
  image: HTMLImageElement | CanvasImageSource,
  width: number,
  height: number,
): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(width, height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

export function resizeImage(
  image: HTMLImageElement,
  width: number,
  height: number,
): HTMLCanvasElement {
  return drawImageToCanvas(image, width, height)
}

export function applyGrayscale(image: HTMLImageElement): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(image.naturalWidth, image.naturalHeight)
  ctx.filter = 'grayscale(100%)'
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  ctx.filter = 'none'
  return canvas
}

/** 圆角半径上限：达到后输出正圆（非正方形会先居中裁切） */
export function getMaxRoundRadius(width: number, height: number): number {
  return Math.floor(Math.min(width, height) / 2)
}

export function applyCircularImage(image: HTMLImageElement): HTMLCanvasElement {
  const srcW = image.naturalWidth
  const srcH = image.naturalHeight
  const size = Math.min(srcW, srcH)
  const sx = (srcW - size) / 2
  const sy = (srcH - size) / 2
  const { canvas, ctx } = createCanvas(size, size)
  const r = size / 2
  ctx.beginPath()
  ctx.arc(r, r, r, 0, Math.PI * 2)
  ctx.closePath()
  ctx.clip()
  ctx.drawImage(image, sx, sy, size, size, 0, 0, size, size)
  return canvas
}

export function applyRoundCorners(
  image: HTMLImageElement,
  radius: number,
): HTMLCanvasElement {
  const w = image.naturalWidth
  const h = image.naturalHeight
  const maxR = getMaxRoundRadius(w, h)

  if (radius >= maxR) {
    return applyCircularImage(image)
  }

  const { canvas, ctx } = createCanvas(w, h)
  const r = Math.min(radius, maxR)
  ctx.beginPath()
  ctx.roundRect(0, 0, canvas.width, canvas.height, r)
  ctx.clip()
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

export function cropImage(
  image: HTMLImageElement,
  crop: { x: number; y: number; width: number; height: number },
): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(crop.width, crop.height)
  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height,
  )
  return canvas
}

export type ImageFormat = 'image/png' | 'image/jpeg' | 'image/webp'

export function getExtension(mime: ImageFormat): string {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg'
    case 'image/webp':
      return 'webp'
    default:
      return 'png'
  }
}
