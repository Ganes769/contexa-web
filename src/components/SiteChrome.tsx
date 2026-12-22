import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export function Brand({ href = '#home' }: { href?: string }) {
  return (
    <a className="brand inline-flex items-center" href={href} aria-label="Contexa home">
      <img className="brand-mark" src="/contexa.svg" width="30" height="33" alt="" />
      Contexa
    </a>
  )
}

export function ThemeToggle() {
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  function toggle() {
    const theme = light ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    setLight(!light)
    try { localStorage.setItem('contexa-theme', theme) } catch { /* Storage may be disabled. */ }
  }

  const label = light ? 'Switch to dark mode' : 'Switch to light mode'
  return (
    <button className="icon-button" onClick={toggle} aria-label={label} title={label}>
      {light ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  )
}
