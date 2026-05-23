import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { cn } from '@/lib/utils'

const ORBS = [
  { className: 'left-[8%] top-[18%] size-48', variant: 'warm', delay: 0 },
  { className: 'right-[12%] top-[25%] size-36', variant: 'cool', delay: 0.4 },
  { className: 'left-[35%] bottom-[20%] size-56', variant: 'warm', delay: 0.8 },
  { className: 'right-[28%] top-[55%] size-32', variant: 'cool', delay: 1.2 },
  { className: 'left-[60%] top-[12%] size-28', variant: 'warm', delay: 0.6 },
]

export function FloatingOrbs() {
  const containerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      if (reduced) return

      gsap.utils.toArray<HTMLElement>('.floating-orb').forEach((orb, i) => {
        gsap.to(orb, {
          y: 'random(-24, 24)',
          x: 'random(-16, 16)',
          rotation: 'random(-8, 8)',
          scale: 'random(0.94, 1.06)',
          duration: 'random(5, 9)',
          delay: ORBS[i]?.delay ?? 0,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      })
    },
    { scope: containerRef },
  )

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      {ORBS.map((orb) => (
        <div
          key={orb.className}
          className={cn(
            'floating-orb absolute rounded-full glass opacity-40',
            orb.variant === 'warm' ? 'orb-warm' : 'orb-cool',
            orb.className,
          )}
        />
      ))}
    </div>
  )
}
