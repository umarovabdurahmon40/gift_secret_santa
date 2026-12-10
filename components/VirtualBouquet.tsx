import { motion, useReducedMotion } from 'framer-motion'
import { bouquet } from '../content'
import { ParticleFlower } from './ParticleFlower'
import { TextButton } from './TextButton'

const ease = [0.22, 1, 0.36, 1] as const

export function VirtualBouquet({ onNext }: { onNext: () => void }) {
  const reduced = useReducedMotion()

  return (
    <div className="flex h-full flex-col px-5 pb-20 pt-16 md:px-10">
      <motion.div
        className="relative z-10 mx-auto max-w-3xl text-center"
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease }}
      >
        <p className="mb-2 text-[0.68rem] tracking-[0.32em] text-muted uppercase">A quiet bloom</p>
        <h2 className="font-serif text-[clamp(2.1rem,4.5vw,3.6rem)] leading-none font-medium tracking-[-0.03em] text-ink">
          {bouquet.title}
        </h2>
      </motion.div>

      <div className="relative min-h-0 flex-1">
        <ParticleFlower className="absolute inset-0" />
      </div>

      <motion.div
        className="relative z-10 mx-auto flex max-w-md flex-col items-center gap-6 text-center"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.75, ease }}
      >
        <p className="text-[0.92rem] leading-relaxed text-muted">{bouquet.caption}</p>
        <TextButton onClick={onNext}>
          Continue
          <span className="inline-block transition-transform duration-500 group-hover:translate-x-1.5">→</span>
        </TextButton>
      </motion.div>
    </div>
  )
}
