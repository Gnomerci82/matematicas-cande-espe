/**
 * La app está diseñada para una tablet en horizontal (unos 1180 × 760 px).
 * En pantallas más chicas (celulares) se achica todo de forma pareja para que
 * entre completa, sin cortar botones. En vertical no se achica: se pide girar.
 */
const DESIGN_W = 1180
const DESIGN_H = 760

export function fitScreen(root: HTMLElement) {
  const apply = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    const portrait = h > w
    const scale = portrait ? 1 : Math.min(w / DESIGN_W, h / DESIGN_H, 1)
    root.style.zoom = String(scale)
    root.style.width = `${w / scale}px`
    root.style.height = `${h / scale}px`
  }
  apply()
  window.addEventListener('resize', apply)
  window.addEventListener('orientationchange', apply)
}
