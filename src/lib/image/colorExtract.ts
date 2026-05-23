import { getColorSync, getPaletteSync } from 'colorthief'

export type ExtractedColors = {
  dominant: string
  palette: string[]
}

export function extractColorsFromImage(
  image: HTMLImageElement,
  colorCount = 6,
): ExtractedColors {
  const dominantColor = getColorSync(image)
  const paletteColors = getPaletteSync(image, { colorCount })

  if (!dominantColor) {
    throw new Error('无法从图片中提取颜色')
  }

  const dominant = dominantColor.hex()
  const palette =
    paletteColors?.map((c) => c.hex()) ?? [dominant]

  return { dominant, palette }
}

export async function copyToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
}
