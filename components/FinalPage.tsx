import { motion, useReducedMotion } from 'framer-motion'
import { ending } from '../content'
import { DustField } from './DustField'
import { TextButton } from './TextButton'

const ease = [0.22, 1, 0.36, 1] as const

export function FinalPage({ onReplay }: { onReplay: () => void }) {
  const reduced = useReducedMotion()
  const lines = [
    { text: ending.title, className: 'font-serif text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] font-medium tracking-[-0.03em] text-ink' },
    { text: ending.line, className: 'mt-6 max-w-sm text-[1rem] leading-relaxed text-muted' },
    { text: ending.wish, className: 'mt-3 font-serif text-[clamp(1.35rem,2.4vw,1.8rem)] italic text-ink' },
  ]

  return (
    <div className="relative flex h-full items-center justify-center px-6 pb-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(234,227,217,0.65),transparent_62%)]" />
      <DustField className="pointer-events-none absolute inset-0 h-full w-full" count={48} />
      <div className="relative z-10 flex max-w-2xl flex-col items-center text-center">
        {lines.map((line, index) => (
          <motion.p
            key={line.text}
            className={line.className}
            initial={reduced ? false : { opacity: 0, y: 16, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: reduced ? 0 : 0.15 + index * 0.28, duration: 0.8, ease }}
          >
            {line.text}
          </motion.p>
        ))}
        <motion.p
          className="mt-10 font-hand text-[1.85rem] text-leaf"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduced ? 0 : 1.15, duration: 0.8 }}
        >
          {ending.signature}
        </motion.p>
        <motion.div
          className="mt-10"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 1.4, duration: 0.6 }}
        >
          <TextButton onClick={onReplay}>Replay</TextButton>
        </motion.div>
      </div>
    </div>
  )
}
