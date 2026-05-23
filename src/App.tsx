import { RouterProvider } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { router } from '@/routes'

export default function App() {
  return (
    <>
      <div className="mesh-background" aria-hidden />
      <div className="noise-overlay" aria-hidden />
      <RouterProvider router={router} />
      <Toaster richColors position="top-center" />
    </>
  )
}
