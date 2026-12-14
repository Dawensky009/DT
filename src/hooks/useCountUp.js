import { useEffect, useRef, useState } from 'react'

// Counts from 0 to `target` once the element scrolls into view.
// Respects prefers-reduced-motion by jumping straight to the value.
//
// Le HTML pré-rendu affiche directement `target` : un compteur qui démarre à 0
// laisserait un « +0 » dans la page pour les robots et les visiteurs sans JS.
// Le client hérite de la même valeur initiale (pas d'écart d'hydratation), puis
// repart de 0 au moment où l'animation démarre.
export function useCountUp(target, { duration = 1600 } = {}) {
  const ref = useRef(null)
  const [value, setValue] = useState(target)
  const started = useRef(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || started.current) return
          started.current = true

          if (prefersReduced) {
            setValue(target)
            return
          }

          setValue(0)
          const start = performance.now()
          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1)
            // easeOutCubic
            const eased = 1 - Math.pow(1 - progress, 3)
            setValue(Math.round(eased * target))
            if (progress < 1) requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        })
      },
      { threshold: 0.4 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [target, duration])

  return [ref, value]
}
