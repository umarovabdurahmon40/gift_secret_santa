import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  onClick: () => void
  className?: string
}

export function TextButton({ children, onClick, className = '' }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-3 border border-accent/80 bg-transparent px-7 py-3.5 text-[0.78rem] tracking-[0.22em] text-ink transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-ivory ${className}`}
    >
      {children}
    </button>
  )
}
