import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ToolWorkspace } from '@/components/image/ToolWorkspace'
import { ImageCanvasPreview } from '@/components/image/ImageCanvasPreview'
import { getToolById } from '@/tools/registry'
import { useImageStore } from '@/store/imageStore'
import {
  parseExifFromFile,
  type ExifDisplayEntry,
} from '@/lib/image/exif'
import { formatFileSize } from '@/lib/image/compress'

export function ExifTool() {
  const tool = getToolById('exif')!
  const sourceFile = useImageStore((s) => s.sourceFile)
  const sourceUrl = useImageStore((s) => s.sourceUrl)
  const [entries, setEntries] = useState<ExifDisplayEntry[] | null>(null)
  const [loading, setLoading] = useState(false)

  const handleParse = async () => {
    if (!sourceFile) return
    setLoading(true)
    try {
      const data = await parseExifFromFile(sourceFile)
      setEntries(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setEntries(null)
  }, [sourceFile])

  return (
    <ToolWorkspace
      tool={tool}
      showDownload={false}
      preview={<ImageCanvasPreview imageUrl={sourceUrl} label="原图预览" />}
    >
      <div className="flex flex-col gap-6">
        {sourceFile && (
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <Badge variant="secondary">{sourceFile.name}</Badge>
            <Badge variant="outline">{formatFileSize(sourceFile.size)}</Badge>
            <Badge variant="outline">{sourceFile.type || '未知类型'}</Badge>
          </div>
        )}
        <Button onClick={() => void handleParse()} disabled={!sourceFile || loading}>
          {loading ? '读取中…' : '读取 EXIF 信息'}
        </Button>

        {entries !== null && entries.length === 0 && (
          <p className="text-sm text-muted-foreground">
            未检测到 EXIF 元数据（PNG、部分导出图或已剥离元数据的文件通常没有 EXIF）。
          </p>
        )}

        {entries && entries.length > 0 && (
          <div className="max-h-[min(50vh,400px)] overflow-y-auto rounded-lg border border-white/8">
            <table className="w-full text-left text-sm">
              <tbody>
                {entries.map((row) => (
                  <tr
                    key={row.label}
                    className="border-b border-white/6 last:border-0"
                  >
                    <th className="w-[38%] px-3 py-2.5 font-medium text-muted-foreground">
                      {row.label}
                    </th>
                    <td className="px-3 py-2.5 break-all text-foreground">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ToolWorkspace>
  )
}
