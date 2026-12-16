import { useEffect, useRef, useState } from 'react'
import { Menu, X, Mail } from 'lucide-react'
import { useLang } from '../i18n/LanguageContext.jsx'
import { profile } from '../i18n/content.js'
import { LOCALES } from '../seo/site.js'

// Les langues vivent maintenant sur des URLs distinctes (/en/ et /fr/) : le
// sélecteur doit donc être fait de vrais liens, pour que les robots suivent le
// chemin d'une version à l'autre. Le onClick ne sert qu'à conserver l'ancre en
// cours pour le visiteur. La langue active reste un lien (crawlable) mais
// porte aria-current="page" et ne se comporte plus comme un bouton.
function LangLinks({ linkClass }) {
  const { lang, setLang, hrefFor, t } = useLang()
  return (
    <>
      {LOCALES.map((l) => {
        const active = l === lang
        return (
          <a
            key={l}
            href={hrefFor(l)}
            hrefLang={l}
            onClick={(e) => {
              e.preventDefault()
              setLang(l)
            }}
            aria-current={active ? 'page' : undefined}
            aria-label={active ? undefined : t.nav.langSwitch}
            className={linkClass(active)}
          >
            {l.toUpperCase()}
          </a>
        )
      })}
    </>
  )
}

export default function Nav() {
  const { t } = useLang()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  const toggleRef = useRef(null)
  const menuRef = useRef(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Le focus entre dans le menu à l'ouverture et revient sur le bouton à la
  // fermeture : sans ça, un utilisateur au clavier reste derrière un panneau
  // dont le scroll de la page est verrouillé.
  useEffect(() => {
    if (open) menuRef.current?.querySelector('a')?.focus()
    else if (wasOpen.current) toggleRef.current?.focus()
    wasOpen.current = open
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  // Sur desktop le menu est masqué en CSS : il ne doit pas rester ouvert
  // (et bloquer le scroll) après un redimensionnement.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e) => {
      if (e.matches) setOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const close = () => setOpen(false)

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'border-b border-line bg-paper/85 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <nav className="container-page flex h-16 items-center justify-between sm:h-20">
        <a href="#top" onClick={close} className="flex items-center" aria-label={profile.name}>
          <img
            src={profile.logo}
            alt={profile.name}
            width={298}
            height={198}
            className="h-11 w-auto object-contain sm:h-14"
          />
        </a>

        <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 lg:flex">
          {t.nav.links.map((link) => (
            <li key={link.id}>
              <a href={`#${link.id}`} className="link-underline text-sm text-muted hover:text-ink">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-5">
          <div
            className="hidden items-center gap-1 rounded-full border border-line bg-paper/80 px-1 py-1 text-sm font-semibold shadow-sm backdrop-blur sm:flex"
            role="group"
            aria-label={t.nav.langLabel}
          >
            <LangLinks
              linkClass={(active) =>
                `rounded-full px-2.5 py-0.5 transition-colors ${
                  active ? 'cursor-default bg-ink text-paper' : 'cursor-pointer text-muted hover:text-ink'
                }`
              }
            />
          </div>

          <a
            href={`mailto:${profile.email}`}
            data-cursor="link"
            className="hidden items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper shadow-sm transition-colors hover:bg-dark xl:inline-flex"
          >
            <Mail size={15} />
            {t.nav.cta}
          </a>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ink lg:hidden"
            aria-label={open ? t.nav.menuClose : t.nav.menuOpen}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" ref={menuRef} className="border-t border-line bg-paper lg:hidden">
          <ul className="container-page flex flex-col py-3">
            {t.nav.links.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={close}
                  className="block py-3 font-display text-2xl text-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li
              className="mt-2 flex items-center gap-3 border-t border-line pt-4 text-sm font-medium"
              role="group"
              aria-label={t.nav.langLabel}
            >
              <LangLinks
                linkClass={(active) =>
                  `py-1.5 ${active ? 'cursor-default text-ink' : 'cursor-pointer text-muted'}`
                }
              />
            </li>
            {/* un <ul> n'accepte que des <li> comme enfants directs */}
            <li className="mt-4">
              <a href={`mailto:${profile.email}`} onClick={close} className="btn-dark w-full">
                <Mail size={16} />
                {t.nav.cta}
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}
