import { AnimatePresence, MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BackButton, Progress } from './components/Chrome'
import { FinalPage } from './components/FinalPage'
import { Introduction } from './components/Introduction'
import { Letter } from './components/Letter'
import { Opening } from './components/Opening'
import { PageTransition } from './components/PageTransition'
import { VirtualBouquet } from './components/VirtualBouquet'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion'

const PAGE_COUNT = 5

export default function App() {
  const [page, setPage] = useState(0)
  const pageRef = useRef(0)
  const lockRef = useRef(false)
  const reduced = usePrefersReducedMotion()

  const go = useCallback(
    (next: number) => {
      if (lockRef.current) return
      if (next < 0 || next >= PAGE_COUNT || next === pageRef.current) return
      lockRef.current = true
      pageRef.current = next
      setPage(next)
      window.setTimeout(() => {
        lockRef.current = false
      }, reduced ? 160 : 760)
    },
    [reduced],
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(pageRef.current + 1)
      if (event.key === 'ArrowLeft') go(pageRef.current - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>
      <main className="relative h-dvh overflow-hidden bg-ivory text-ink">
        <div className="grain" aria-hidden="true" />
        <AnimatePresence mode="wait">
          <PageTransition key={page}>
            {page === 0 && <Opening onNext={() => go(1)} />}
            {page === 1 && <Introduction onNext={() => go(2)} />}
            {page === 2 && <VirtualBouquet onNext={() => go(3)} />}
            {page === 3 && <Letter onNext={() => go(4)} />}
            {page === 4 && <FinalPage onReplay={() => go(0)} />}
          </PageTransition>
        </AnimatePresence>
        {page > 0 && <BackButton onClick={() => go(page - 1)} />}
        <Progress page={page} count={PAGE_COUNT} onSelect={go} />
      </main>
    </MotionConfig>
  )
}
