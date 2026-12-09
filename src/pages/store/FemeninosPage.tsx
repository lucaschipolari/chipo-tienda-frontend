import HomePage from './HomePage'

/**
 * FemeninosPage — el MISMO diseño de la home (buscador, filtros, combos,
 * grilla), filtrado por el tag "femenino" y con los colores invertidos
 * (claro) vía CSS. La clase .theme-invert invierte toda la página y
 * des-invierte las fotos para que se vean normales.
 */
export default function FemeninosPage() {
  return (
    <div className="theme-invert">
      <HomePage tag="femenino" />
    </div>
  )
}
