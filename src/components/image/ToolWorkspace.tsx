import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GlassCard } from '@/components/layout/GlassCard'
import type { ToolDefinition } from '@/tools/registry'
import { ImageDropzone } from './ImageDropzone'
import { DownloadBar } from './DownloadBar'
import type { ImageFormat } from '@/lib/image/canvas'

type ToolWorkspaceProps = {
  tool: ToolDefinition
  children: ReactNode
  preview: ReactNode
  mime?: ImageFormat
  downloadExt?: 'ico'
  getCanvas?: () => HTMLCanvasElement | null
  showDownload?: boolean
}

export function ToolWorkspace({
  tool,
  children,
  preview,
  mime,
  downloadExt,
  getCanvas,
  showDownload = true,
}: ToolWorkspaceProps) {
  const Icon = tool.icon

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4">
        <Button variant="ghost" size="sm" className="w-fit" asChild>
          <Link to="/">
            <ArrowLeft data-icon="inline-start" />
            返回工具列表
          </Link>
        </Button>
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-lg icon-well">
            <Icon className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {tool.title}
            </h1>
            <p className="text-muted-foreground">{tool.description}</p>
          </div>
        </div>
      </div>

      <ImageDropzone />

      <div className="grid gap-8 lg:grid-cols-2">
        <GlassCard className="flex flex-col gap-6">{children}</GlassCard>
        <div className="flex flex-col gap-6">{preview}</div>
      </div>

      {showDownload && (
        <GlassCard>
          <DownloadBar mime={mime} downloadExt={downloadExt} getCanvas={getCanvas} />
        </GlassCard>
      )}
    </div>
  )
}
