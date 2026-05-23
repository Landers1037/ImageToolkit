import { Navigate, useParams } from 'react-router-dom'
import { getToolById } from '@/tools/registry'
import { useImageStore } from '@/store/imageStore'
import { useEffect } from 'react'

export function ToolPage() {
  const { toolId } = useParams<{ toolId: string }>()
  const tool = getToolById(toolId)
  const reset = useImageStore((s) => s.reset)

  useEffect(() => {
    return () => reset()
  }, [toolId, reset])

  if (!tool) {
    return <Navigate to="/" replace />
  }

  const ToolComponent = tool.component
  return <ToolComponent />
}
