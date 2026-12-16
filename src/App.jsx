import Cursor from './components/Cursor.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
// import Services from './components/Services.jsx' // hidden for now — re-enable when ready
import Expertise from './components/Expertise.jsx'
import Experience from './components/Experience.jsx'
import Education from './components/Education.jsx'
import Certifications from './components/Certifications.jsx'
import Work from './components/Work.jsx'
// import Banner from './components/Banner.jsx' // hidden for now — re-enable when ready
import Footer from './components/Footer.jsx'
import { useLang } from './i18n/LanguageContext.jsx'

export default function App() {
  const { t } = useLang()

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        {t.nav.skip}
      </a>
      <Cursor />
      <ScrollProgress />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        {/* <Services /> hidden for now — re-enable when ready */}
        <Expertise />
        <Experience />
        <Education />
        <Certifications />
        <Work />
        {/* <Banner /> hidden for now — re-enable when ready */}
      </main>
      <Footer />
    </>
  )
}
