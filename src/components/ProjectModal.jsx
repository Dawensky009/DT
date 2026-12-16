import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ArrowUpRight } from 'lucide-react'
import Logo from './Logo.jsx'
import { useLang } from '../i18n/LanguageContext.jsx'
import { profile } from '../i18n/content.js'

// Popup that shows a project's screenshots + a "Visit site" link.
export default function ProjectModal({ project, onClose }) {
  const { t } = useLang()
  const closeRef = useRef(null)
  const dialogRef = useRef(null)
  const restoreFocusRef = useRef(null)

  // onClose est une fonction recréée à chaque rendu du parent : la garder dans
  // une ref évite de relancer cet effet (et de replacer le focus) à chaque
  // re-rendu tant que la popup est ouverte.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!project) return

    // On mémorise l'élément qui avait le focus pour le lui rendre à la fermeture.
    restoreFocusRef.current = document.activeElement
    closeRef.current?.focus()

    const focusables = () =>
      Array.from(
        dialogRef.current?.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      )

    const onKey = (e) => {
      if (e.key === 'Escape') {
        onCloseRef.current()
        return
      }
      // Piège de focus : tant que la popup est ouverte, la tabulation y reste.
      if (e.key !== 'Tab') return
      const items = focusables()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      restoreFocusRef.current?.focus?.()
    }
  }, [project])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-ink/70 p-4 backdrop-blur-sm sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="relative my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-paper shadow-2xl"
            initial={{ opacity: 0, scale: 0.97, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* header */}
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-paper/95 px-6 py-5 backdrop-blur sm:px-8">
              <div>
                <div className="flex items-center gap-2.5 text-xs uppercase tracking-label text-muted">
                  <span>{project.tag}</span>
                  <span>·</span>
                  <span>{project.ready ? project.year : t.work.soon}</span>
                </div>
                <h3 id="project-modal-title" className="mt-2 font-display text-2xl text-ink sm:text-3xl">
                  {project.title}
                </h3>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={t.work.closeLabel}
                data-cursor="link"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-canvas"
              >
                <X size={20} />
              </button>
            </div>

            {/* body */}
            <div className="px-6 py-6 sm:px-8">
              <p className="max-w-xl text-[15px] leading-relaxed text-muted">{project.desc}</p>

              {project.credit && (
                <p className="mt-4 max-w-xl border-l-2 border-line pl-3 text-[0.8125rem] leading-relaxed text-muted">
                  {project.credit}
                </p>
              )}

              {project.points?.length > 0 && (
                <div className="mt-6">
                  <p className="text-[0.75rem] font-medium uppercase tracking-label text-muted">
                    {t.work.highlights}
                  </p>
                  <ul className="mt-3 max-w-xl space-y-2 text-[15px] leading-relaxed text-muted">
                    {project.points.map((point) => (
                      <li key={point} className="flex gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-ink/40"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.stack?.length > 0 && (
                <div className="mt-6">
                  <p className="text-[0.75rem] font-medium uppercase tracking-label text-muted">
                    {t.work.stackLabel}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {project.stack.map((tool) => (
                      <li
                        key={tool}
                        className="flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1 text-[0.75rem] font-medium text-ink"
                      >
                        <Logo logo={profile.toolLogos[tool]} />
                        {tool}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.url && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="link"
                  className="btn-dark group mt-8"
                >
                  {t.work.visitLabel}
                  <ArrowUpRight size={18} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              )}

              {project.images?.length ? (
                <div className="mt-8 space-y-4">
                  {project.images.map((img, i) => (
                    <picture key={i}>
                      <source srcSet={img.webp} type="image/webp" />
                      <img
                        src={img.src}
                        alt={`${project.title}, ${t.work.screenshot} ${i + 1}`}
                        width={img.width}
                        height={img.height}
                        loading="lazy"
                        decoding="async"
                        className="w-full rounded-xl border border-line"
                      />
                    </picture>
                  ))}
                </div>
              ) : (
                <div className="mt-8 rounded-xl border border-dashed border-line bg-canvas py-14 text-center text-sm text-muted">
                  {t.work.soonGallery}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
