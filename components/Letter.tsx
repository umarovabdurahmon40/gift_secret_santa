import { motion, useReducedMotion } from 'framer-motion'
import { letter } from '../content'
import { TextButton } from './TextButton'

const ease = [0.22, 1, 0.36, 1] as const

export function Letter({ onNext }: { onNext: () => void }) {
  const reduced = useReducedMotion()

  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-8 overflow-y-auto px-5 pb-24 pt-16">
      <motion.article
        className="paper relative w-full max-w-xl px-7 py-9 sm:px-12 sm:py-12"
        initial={reduced ? false : { opacity: 0, y: 28, scale: 0.98 }}
        animate={
          reduced
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 1, y: [18, -6, 0], scale: 1 }
        }
        transition={
          reduced
            ? { duration: 0.2 }
            : { duration: 1.15, ease, times: [0, 0.72, 1] }
        }
      >
        <div className="mb-7 flex items-center gap-4">
          <span className="h-px flex-1 bg-accent/70" />
          <span className="font-hand text-[1.55rem] leading-none text-leaf">a little note</span>
          <span className="h-px flex-1 bg-accent/70" />
        </div>
        <div className="space-y-5">
          {letter.map((paragraph, index) => (
            <motion.p
              key={paragraph.slice(0, 24)}
              className="font-serif text-[clamp(1.12rem,2.1vw,1.38rem)] leading-[1.65] text-ink"
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : 0.35 + index * 0.28, duration: 0.75, ease }}
            >
              {paragraph}
            </motion.p>
          ))}
        </div>
      </motion.article>
      <motion.div
        className="shrink-0"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 1.15, duration: 0.6 }}
      >
        <TextButton onClick={onNext}>
          Continue
          <span className="inline-block transition-transform duration-500 group-hover:translate-x-1.5">→</span>
        </TextButton>
      </motion.div>
    </div>
  )
}
