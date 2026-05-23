import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Button } from '@/components/ui/button'
import { FloatingOrbs } from './FloatingOrbs'

gsap.registerPlugin(ScrollTrigger)

const TITLE = 'ImageToolkit'

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (reduced) {
        gsap.set('.hero-title-char, .hero-sub, .hero-cta, .hero-eyebrow', {
          opacity: 1,
          y: 0,
        })
        return
      }

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.hero-eyebrow', { y: 16, opacity: 0, duration: 0.5 })
        .from('.hero-title-char', {
          y: 72,
          opacity: 0,
          stagger: 0.035,
          duration: 0.75,
        }, '-=0.2')
        .from('.hero-sub', { y: 28, opacity: 0, duration: 0.55 }, '-=0.3')
        .from('.hero-cta', { scale: 0.92, opacity: 0, duration: 0.45 }, '-=0.2')

      gsap.to('.hero-parallax-bg', {
        yPercent: 20,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    },
    { scope: heroRef },
  )

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[88vh] flex-col items-center justify-center overflow-hidden px-4 py-28 text-center"
    >
      <div className="hero-parallax-bg absolute inset-0">
        <FloatingOrbs />
      </div>

      <div className="relative z-10 flex max-w-4xl flex-col items-center gap-8">
        <p className="hero-eyebrow">Local-first · Private</p>
        <h1 className="flex flex-wrap justify-center gap-0 font-display text-5xl font-bold tracking-tight sm:text-7xl">
          {TITLE.split('').map((char, i) => (
            <span
              key={`${char}-${i}`}
              className="hero-title-char hero-title-gradient inline-block"
            >
              {char}
            </span>
          ))}
        </h1>
        <p className="hero-sub max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          纯前端图片工具箱 · 裁剪、旋转、滤镜、压缩、水印、格式转换、EXIF 等
          <span className="mt-2 block text-sm text-muted-foreground/80">
            全部在浏览器本地完成，数据不上传
          </span>
        </p>
        <div className="hero-cta flex flex-wrap justify-center gap-3 pt-2">
          <Button size="lg" className="min-w-36 font-semibold" asChild>
            <a href="#tools">探索工具</a>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="min-w-36 border-white/12 bg-white/3 font-semibold hover:bg-white/6"
            asChild
          >
            <Link to="/tools/resize">立即开始</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
