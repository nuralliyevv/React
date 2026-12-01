const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd']

// 1234 -> "1.23K". Whole numbers below 1000 are shown as-is.
export function fmt(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '0'
  if (!Number.isFinite(n)) return '∞'
  const abs = Math.abs(n)
  if (abs < 1000) return Number.isInteger(n) ? String(n) : n.toFixed(abs < 10 ? 1 : 0)
  const exp = Math.floor(Math.log10(abs) / 3)
  if (exp >= SUFFIXES.length) return n.toExponential(2).replace('+', '')
  const val = n / Math.pow(1000, exp)
  const digits = val < 10 ? 2 : val < 100 ? 1 : 0
  return `${val.toFixed(digits)}${SUFFIXES[exp]}`
}

export function fmtDec(n, digits = 1) {
  return Number(n).toFixed(digits).replace(/\.0+$/, '')
}

export function fmtPct(n, digits = 0) {
  return `${(n * 100).toFixed(digits).replace(/\.0+$/, '')}%`
}

export function fmtInt(n) {
  return Math.floor(n).toLocaleString('en-US')
}

export function fmtTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const sec = total % 60
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`
  if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s`
  return `${sec}s`
}

export function fmtSeconds(ms) {
  return `${(ms / 1000).toFixed(1)}s`
}

// Pretty-print a derived stat for the shop cards.
export function formatStat(stat, v) {
  switch (stat) {
    case 'autoRate':
      return `${fmtDec(v, 2)}/s`
    case 'critChance':
      return fmtPct(v)
    case 'critMult':
      return `×${fmtDec(v, 2)}`
    case 'coinMult':
      return `+${Math.round((v - 1) * 100)}%`
    default:
      return fmt(Math.round(v))
  }
}
