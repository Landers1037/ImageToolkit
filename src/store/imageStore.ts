import { create } from 'zustand'

const MAX_FILE_SIZE = 20 * 1024 * 1024

type ImageStore = {
  sourceFile: File | null
  sourceUrl: string | null
  sourceImage: HTMLImageElement | null
  processedBlob: Blob | null
  processedUrl: string | null
  isProcessing: boolean
  progress: number
  progressLabel: string
  error: string | null
  setSource: (file: File) => Promise<void>
  setResult: (blob: Blob) => void
  setProcessing: (value: boolean, label?: string) => void
  setProgress: (value: number, label?: string) => void
  setError: (message: string | null) => void
  reset: () => void
  clearResult: () => void
}

function revoke(url: string | null) {
  if (url) URL.revokeObjectURL(url)
}

export const useImageStore = create<ImageStore>((set, get) => ({
  sourceFile: null,
  sourceUrl: null,
  sourceImage: null,
  processedBlob: null,
  processedUrl: null,
  isProcessing: false,
  progress: 0,
  progressLabel: '',
  error: null,

  setSource: async (file: File) => {
    if (!file.type.startsWith('image/')) {
      set({ error: '请选择有效的图片文件' })
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      set({ error: '图片大小不能超过 20MB' })
      return
    }

    const prev = get()
    revoke(prev.sourceUrl)
    revoke(prev.processedUrl)

    const url = URL.createObjectURL(file)
    const img = new Image()
    img.src = url
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('图片加载失败'))
    })

    set({
      sourceFile: file,
      sourceUrl: url,
      sourceImage: img,
      processedBlob: null,
      processedUrl: null,
      error: null,
      progress: 0,
      progressLabel: '',
    })
  },

  setResult: (blob: Blob) => {
    const prev = get()
    revoke(prev.processedUrl)
    const url = URL.createObjectURL(blob)
    set({
      processedBlob: blob,
      processedUrl: url,
      isProcessing: false,
      progress: 100,
      progressLabel: '',
    })
  },

  setProcessing: (value, label = '') => {
    set({ isProcessing: value, progressLabel: label })
  },

  setProgress: (value, label) => {
    set((s) => ({
      progress: value,
      progressLabel: label ?? s.progressLabel,
    }))
  },

  setError: (message) => set({ error: message, isProcessing: false }),

  clearResult: () => {
    const prev = get()
    revoke(prev.processedUrl)
    set({ processedBlob: null, processedUrl: null, progress: 0 })
  },

  reset: () => {
    const prev = get()
    revoke(prev.sourceUrl)
    revoke(prev.processedUrl)
    set({
      sourceFile: null,
      sourceUrl: null,
      sourceImage: null,
      processedBlob: null,
      processedUrl: null,
      isProcessing: false,
      progress: 0,
      progressLabel: '',
      error: null,
    })
  },
}))
