import { useCallback } from 'react'
import { toast } from 'sonner'
import { useImageStore } from '@/store/imageStore'

export function useImageProcessor() {
  const store = useImageStore()

  const run = useCallback(
    async (
      processor: () => Promise<Blob>,
      options?: { successMessage?: string },
    ) => {
      if (!store.sourceImage) {
        toast.error('请先上传图片')
        return
      }
      store.setError(null)
      store.setProcessing(true, '处理中…')
      store.setProgress(10)
      try {
        const blob = await processor()
        store.setResult(blob)
        store.setProgress(100)
        toast.success(options?.successMessage ?? '处理完成')
      } catch (e) {
        const msg = e instanceof Error ? e.message : '处理失败'
        store.setError(msg)
        toast.error(msg)
      } finally {
        store.setProcessing(false)
      }
    },
    [store],
  )

  return { ...store, run }
}
