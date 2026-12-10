import { ArrowLeft } from 'lucide-react'

type ProgressProps = {
  page: number
  count: number
  onSelect: (index: number) => void
}

export function Progress({ page, count, onSelect }: ProgressProps) {
  return (
    <nav
      aria-label="Pages"
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5"
    >
      {Array.from({ length: count }, (_, index) => {
        const active = index === page
        return (
          <button
            key={index}
            type="button"
            aria-label={`Go to page ${index + 1}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelect(index)}
            className={`h-px cursor-pointer transition-all duration-500 ${
              active ? 'w-9 bg-ink' : 'w-4 bg-accent/80 hover:w-6 hover:bg-ink/70'
            }`}
          />
        )
      })}
    </nav>
  )
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed left-[max(1.15rem,env(safe-area-inset-left))] top-[max(1.15rem,env(safe-area-inset-top))] z-30 inline-flex items-center gap-2 text-[0.72rem] tracking-[0.22em] text-muted uppercase transition-colors duration-300 hover:text-ink"
    >
      <ArrowLeft size={15} strokeWidth={1.25} />
      Back
    </button>
  )
}
