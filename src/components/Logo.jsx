// Petit logo de marque (outil, entreprise, institution). Décoratif : le nom
// texte qui l'accompagne porte déjà l'information accessible.
export default function Logo({ logo, className = 'h-4' }) {
  if (!logo) return null

  return (
    <img
      src={logo.src}
      alt=""
      width={logo.width}
      height={logo.height}
      loading="lazy"
      decoding="async"
      className={`${className} w-auto shrink-0`}
    />
  )
}
