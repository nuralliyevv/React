import { icon } from '../pixel/icons'

// Pixel-art icon. `scale` = screen pixels per art pixel (integers keep it crisp).
export function PixelIcon({ name, scale = 2, className = '' }) {
  const { url, w, h } = icon(name)
  return <img className={`pxi ${className}`} src={url} width={w * scale} height={h * scale} alt="" draggable={false} />
}

export function CoinIcon({ scale = 2 }) {
  return <PixelIcon name="coin" scale={scale} />
}

export function SwordLogo() {
  return <PixelIcon name="logo" scale={2} className="logo-icon" />
}

export function GearIcon() {
  return <PixelIcon name="gear" scale={2} />
}

export function CloseIcon() {
  return <PixelIcon name="close" scale={2} />
}
