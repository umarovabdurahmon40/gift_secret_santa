import { motion, useReducedMotion } from 'framer-motion'
import { introduction } from '../content'
import { TextButton } from './TextButton'

const ease = [0.22, 1, 0.36, 1] as const

export function Introduction({ onNext }: { onNext: () => void }) {
  const reduced = useReducedMotion()

  return (
    <div className="relative flex h-full flex-col items-center justify-center px-6 pb-24 pt-20">
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-leaf/10 blur-3xl"
        animate={reduced ? undefined : { x: [-18, 22, -18], y: [0, -16, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center">
        <div className="flex flex-col gap-8 text-center md:gap-12">
          {introduction.map((line, index) => (
            <motion.p
              key={line}
              className="font-serif text-[clamp(1.65rem,3.6vw,2.85rem)] leading-[1.22] font-medium tracking-[-0.02em] text-ink"
              initial={reduced ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : 0.18 + index * 0.42, duration: 0.85, ease }}
            >
              {line}
            </motion.p>
          ))}
        </div>
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 1.6, duration: 0.7, ease }}
          className="mt-14"
        >
          <TextButton onClick={onNext}>
            Continue
            <span className="inline-block transition-transform duration-500 group-hover:translate-x-1.5">→</span>
          </TextButton>
        </motion.div>
      </div>
    </div>
  )
}
