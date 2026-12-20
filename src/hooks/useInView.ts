import { useEffect, useRef, useState } from 'react'

type Options = {
  /** Once visible, stays "seen" (default true). */
  once?: boolean
  rootMargin?: string
  threshold?: number
}

/** Observe when an element enters the viewport (lazy rows / skeletons). */
export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: Options = {},
) {
  const { once = true, rootMargin = '200px 0px', threshold = 0.01 } = options
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // SSR / no IntersectionObserver: render immediately
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { rootMargin, threshold },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [once, rootMargin, threshold])

  return { ref, inView }
}
