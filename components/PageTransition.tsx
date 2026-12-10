import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

const ease = [0.22, 1, 0.36, 1] as const

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.section
      className="absolute inset-0"
      initial={{ opacity: 0, y: 26, scale: 0.988, filter: 'blur(10px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -18, scale: 1.012, filter: 'blur(8px)' }}
      transition={{ duration: 0.72, ease }}
    >
      {children}
    </motion.section>
  )
}
