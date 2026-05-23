import { createCanvas } from './canvas'

export type TransformOp =
  | 'rotate-90-cw'
  | 'rotate-90-ccw'
  | 'rotate-180'
  | 'flip-x'
  | 'flip-y'

export function applyTransform(
  image: HTMLImageElement,
  op: TransformOp,
): HTMLCanvasElement {
  const w = image.naturalWidth
  const h = image.naturalHeight
  const swap = op === 'rotate-90-cw' || op === 'rotate-90-ccw'
  const cw = swap ? h : w
  const ch = swap ? w : h

  const { canvas, ctx } = createCanvas(cw, ch)
  ctx.translate(cw / 2, ch / 2)

  switch (op) {
    case 'rotate-90-cw':
      ctx.rotate(Math.PI / 2)
      break
    case 'rotate-90-ccw':
      ctx.rotate(-Math.PI / 2)
      break
    case 'rotate-180':
      ctx.rotate(Math.PI)
      break
    case 'flip-x':
      ctx.scale(-1, 1)
      break
    case 'flip-y':
      ctx.scale(1, -1)
      break
  }

  ctx.drawImage(image, -w / 2, -h / 2, w, h)
  return canvas
}
