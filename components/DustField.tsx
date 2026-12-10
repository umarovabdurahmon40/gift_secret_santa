import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

type Dot = {
  x: number
  y: number
  r: number
  speed: number
  alpha: number
  phase: number
}

export function DustField({
  className = '',
  count = 32,
}: {
  className?: string
  count?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const dots: Dot[] = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.35 + 0.35,
      speed: Math.random() * 0.012 + 0.004,
      alpha: Math.random() * 0.22 + 0.06,
      phase: Math.random() * Math.PI * 2,
    }))

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, rect.width * ratio)
      canvas.height = Math.max(1, rect.height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    let frame = 0
    const draw = (time: number) => {
      const rect = canvas.getBoundingClientRect()
      context.clearRect(0, 0, rect.width, rect.height)
      for (const dot of dots) {
        const drift = reduced ? 0 : time * 0.00001 * dot.speed
        const y = (dot.y - drift + 1) % 1
        const x = dot.x + (reduced ? 0 : Math.sin(time * 0.00018 + dot.phase) * 0.012)
        context.beginPath()
        context.fillStyle = `rgba(184, 161, 141, ${dot.alpha})`
        context.arc(x * rect.width, y * rect.height, dot.r, 0, Math.PI * 2)
        context.fill()
      }
      frame = window.requestAnimationFrame(draw)
    }

    frame = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [count, reduced])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}
