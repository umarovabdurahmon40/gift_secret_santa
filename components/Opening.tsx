import { motion, useReducedMotion } from 'framer-motion'
import { opening } from '../content'
import { DustField } from './DustField'
import { TextButton } from './TextButton'

const ease = [0.22, 1, 0.36, 1] as const

export function Opening({ onNext }: { onNext: () => void }) {
  const reduced = useReducedMotion()
  const letters = Array.from(opening.title)

  return (
    <div className="relative flex h-full items-center justify-center px-6 pb-20">
      <DustField className="pointer-events-none absolute inset-0 h-full w-full" count={40} />
      <div className="relative z-10 flex max-w-3xl flex-col items-center text-center">
        <p className="mb-8 font-hand text-[1.7rem] text-leaf">for someone special</p>
        <h1 className="max-w-[9.2em] font-serif text-[clamp(3.15rem,6.6vw,5.7rem)] leading-[0.94] font-medium tracking-[-0.03em] text-ink">
          {letters.map((letter, index) => (
            <motion.span
              key={`${letter}-${index}`}
              className="inline-block"
              initial={reduced ? false : { opacity: 0, y: 18, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: reduced ? 0 : 0.12 + index * 0.028, duration: 0.75, ease }}
            >
              {letter === ' ' ? '\u00A0' : letter}
            </motion.span>
          ))}
        </h1>
        <motion.p
          className="mt-8 max-w-sm text-[0.98rem] leading-relaxed text-muted"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 1.25, duration: 0.8, ease }}
        >
          {opening.subtitle}
        </motion.p>
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 1.7, duration: 0.75, ease }}
          className="mt-12"
        >
          <TextButton onClick={onNext}>
            {opening.button}
            <span className="inline-block transition-transform duration-500 group-hover:translate-x-1.5">→</span>
          </TextButton>
        </motion.div>
      </div>
    </div>
  )
}
