type ProgressCallback = (
  key: string,
  current: number,
  total: number,
) => void

export async function removeBackgroundFromFile(
  file: File | Blob,
  onProgress?: ProgressCallback,
): Promise<Blob> {
  const { removeBackground } = await import('@imgly/background-removal')
  const result = await removeBackground(file, {
    model: 'isnet',
    output: { format: 'image/png', quality: 1 },
    progress: onProgress,
  })
  return result
}
