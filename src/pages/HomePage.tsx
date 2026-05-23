import { HeroSection } from '@/components/home/HeroSection'
import { ToolGrid } from '@/components/home/ToolGrid'

export function HomePage() {
  return (
    <>
      <HeroSection />
      <ToolGrid />
      <footer className="border-t border-white/6 py-10 text-center text-xs tracking-wide text-muted-foreground">
        <p>ImageToolkit</p>
        <p className="mt-1 text-muted-foreground/70">
          纯前端处理 · 图片不会上传到服务器
        </p>
      </footer>
    </>
  )
}
