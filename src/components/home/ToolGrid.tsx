import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { GlassCard } from '@/components/layout/GlassCard'
import { tools } from '@/tools/registry'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

export function ToolGrid() {
  const gridRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      if (reduced) return

      gsap.from('.tool-card', {
        y: 48,
        opacity: 0,
        stagger: 0.07,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: gridRef.current,
          start: 'top 88%',
        },
      })

      const cards = gsap.utils.toArray<HTMLElement>('.tool-card-inner')
      cards.forEach((card) => {
        const quickY = gsap.quickTo(card, 'y', {
          duration: 0.35,
          ease: 'power2.out',
        })
        card.addEventListener('mouseenter', () => quickY(-4))
        card.addEventListener('mouseleave', () => quickY(0))
      })
    },
    { scope: gridRef },
  )

  return (
    <section id="tools" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <div className="mb-14 flex flex-col gap-3 text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
          Toolkit
        </p>
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          图片工具
        </h2>
        <p className="mx-auto max-w-md text-muted-foreground">
          选择工具，上传图片，即刻在本地完成处理
        </p>
      </div>
      <div
        ref={gridRef}
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {tools.map((tool) => {
          const Icon = tool.icon
          return (
            <Link key={tool.id} to={`/tools/${tool.id}`} className="tool-card block">
              <GlassCard
                strong
                className={cn('tool-card-glow tool-card-inner h-full p-5')}
              >
                <div className="flex flex-col gap-4">
                  <div
                    className={cn(
                      'flex size-11 items-center justify-center rounded-lg icon-well',
                    )}
                  >
                    <Icon className="size-5 text-primary" />
                  </div>
                  <div className="flex flex-col gap-1.5 text-left">
                    <h3 className="font-display text-base font-semibold">
                      {tool.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {tool.description}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
