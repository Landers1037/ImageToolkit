import exifr from 'exifr'

export type ExifDisplayEntry = {
  label: string
  value: string
}

const EXIF_LABELS: Record<string, string> = {
  Make: '相机品牌',
  Model: '相机型号',
  LensModel: '镜头',
  DateTimeOriginal: '拍摄时间',
  ExposureTime: '曝光时间',
  FNumber: '光圈',
  ISO: 'ISO',
  FocalLength: '焦距',
  FocalLengthIn35mmFormat: '等效焦距',
  ExposureProgram: '曝光程序',
  MeteringMode: '测光模式',
  Flash: '闪光灯',
  WhiteBalance: '白平衡',
  Orientation: '方向',
  ImageWidth: '图片宽度',
  ImageHeight: '图片高度',
  GPSLatitude: '纬度',
  GPSLongitude: '经度',
  GPSAltitude: '海拔',
  Software: '软件',
  Artist: '作者',
  Copyright: '版权',
}

function formatValue(key: string, value: unknown): string {
  if (value == null) return '—'
  if (value instanceof Date) {
    return value.toLocaleString('zh-CN')
  }
  if (key === 'ExposureTime' && typeof value === 'number') {
    if (value < 1) return `1/${Math.round(1 / value)}s`
    return `${value}s`
  }
  if (key === 'FNumber' && typeof value === 'number') {
    return `f/${value}`
  }
  if (key === 'FocalLength' && typeof value === 'number') {
    return `${value}mm`
  }
  if (typeof value === 'object') {
    return JSON.stringify(value)
  }
  return String(value)
}

export async function parseExifFromFile(file: File): Promise<ExifDisplayEntry[]> {
  try {
    const data = await exifr.parse(file, {
      tiff: true,
      xmp: false,
      icc: false,
      iptc: false,
      jfif: false,
    })
    if (!data || typeof data !== 'object') {
      return []
    }

    const entries: ExifDisplayEntry[] = []
    const record = data as Record<string, unknown>

    for (const [key, value] of Object.entries(record)) {
      if (value === undefined || value === null) continue
      entries.push({
        label: EXIF_LABELS[key] ?? key,
        value: formatValue(key, value),
      })
    }

    return entries.sort((a, b) => a.label.localeCompare(b.label, 'zh-CN'))
  } catch {
    return []
  }
}

export async function hasExif(file: File): Promise<boolean> {
  return exifr.parse(file).then(Boolean).catch(() => false)
}
