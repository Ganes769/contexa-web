import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useInView, useScroll } from 'framer-motion'
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Menu,
  Moon, Pause, Play, Plug, Sun, X,
} from 'lucide-react'
import useReveal from './useReveal'
import Comparison from './components/Comparison'
import HowItWorks from './components/HowItWorks'
import FlowLines from './components/FlowLines'
import HeroArt from './components/HeroArt'
import SignupDialog from './components/SignupDialog'
import Integrations from './components/Integrations'
import ToolExample from './components/ToolExample'

const github = 'https://github.com/Ganes769/contexa'
const nav = [
  ['Demo', '#problem'],
  ['How it works', '#how-it-works'],
  ['Integrations', '#integrations'],
  ['Tool example', '#tool-example'],
  ['GitHub', github],
]

const clients = [
  ['claude', 'Claude'],
  ['cursor', 'Cursor'],
  ['copilot', 'GitHub Copilot'],
  ['codex', 'Codex'],
  ['windsurf', 'Windsurf'],
]

function Brand() {
  return (
    <a className="brand inline-flex items-center" href="#home" aria-label="Contexa home">
      <img className="brand-mark" src="/contexa.svg" width="30" height="33" alt="" />
      Contexa
    </a>
  )
}

function ThemeToggle() {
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

type SignupProps = { signup: () => void }

function Header({ signup, paused, toggle }: SignupProps & { paused: boolean; toggle: () => void }) {
  const { scrollYProgress } = useScroll()
  const playbackLabel = paused ? 'Play animation' : 'Pause animation'
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    document.querySelector<HTMLElement>('#navigation a')?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        document.getElementById('menu-toggle')?.focus()
      }
    }
    function dismiss(event: Event) {
      if (!(event.target as Element).closest('header')) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])

  return (
    <header>
      <div className="wrap flex h-full items-center justify-between">
        <div onClick={() => setOpen(false)}><Brand /></div>
        <nav id="navigation" className={open ? 'open' : ''} aria-label="Main">
          {nav.map(([name, href]) => (
            <a key={name} href={href} onClick={() => setOpen(false)}>
              {href === github && <img className="logo-github" src="/logos/github.svg" alt="" width="16" />}
              {name}{href === github && <ArrowUpRight size={15} />}
            </a>
          ))}
        </nav>
        <div className="header-actions flex items-center">
          <button className="icon-button motion-toggle" onClick={toggle} aria-label={playbackLabel} title={playbackLabel}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
          <ThemeToggle />
          <button className="button header-cta" onClick={() => { setOpen(false); signup() }}>
            <span>Get early access</span><ArrowUpRight size={16} />
          </button>
          <button className="icon-button menu" id="menu-toggle" aria-controls="navigation"
            aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      <motion.div className="read-progress" style={{ scaleX: scrollYProgress }} />
    </header>
  )
}

function SignupButton({ signup }: SignupProps) {
  return (
    <button className="button primary" onClick={signup}>
      Get early access <ArrowRight size={18} />
    </button>
  )
}

function Compatibility() {
  const reveal = useReveal<HTMLUListElement>()
  return (
    <section className="compatibility" aria-labelledby="client-label">
      <div className="wrap client-row">
        <h2 id="client-label"><Plug size={19} aria-hidden="true" />Compatible MCP clients</h2>
        <ul className="client-list" {...reveal}>
          {clients.map(([id, name], index) => (
            <li key={id} style={{ animationDelay: `${index * 150}ms` }}>
              <span><img src={`/logos/${id}.svg`} className={`logo-${id}`} alt="" />{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Hero({ signup, paused }: SignupProps & { paused: boolean }) {
  const hero = useRef<HTMLDivElement>(null)
  const inView = useInView(hero)
  return (
    <section className="opening" aria-labelledby="headline">
      <div className="hero relative isolate" ref={hero} data-active={inView}>
        <FlowLines />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <button className="badge inline-flex items-center" onClick={signup}>
              <span />Now in early access<ArrowRight size={14} />
            </button>
            <h1 id="headline">
              <span className="headline-line">Your AI knows code.</span>{' '}
              <span className="headline-line">It’s missing <span className="highlight">
                <span className="accent-text">context.</span>
                <svg viewBox="0 0 260 18" fill="none" aria-hidden="true">
                  <path d="M4 15 Q110 -3 255 8 Q171 5 68 15" pathLength="1" />
                </svg>
              </span></span>
            </h1>
            <p>Contexa connects pull requests, tickets, and Slack threads through MCP so your AI coding assistant can explain the decisions behind your code.</p>
            <div className="hero-buttons flex items-center gap-3.5">
              <SignupButton signup={signup} />
              <a className="button secondary" href="#how-it-works">
                See how it works <ArrowDown size={17} />
              </a>
            </div>
          </div>
          <HeroArt paused={paused} />
        </div>
      </div>
      <Compatibility />
    </section>
  )
}

function Section({ id, children }: { id: string; children: ReactNode }) {
  const section = useRef<HTMLElement>(null)
  const active = useInView(section)
  const entered = useInView(section, { once: true, margin: '0px 0px -60px' })
  return (
    <section ref={section} id={id} className="page-section" data-active={active} data-entered={entered}>
      <div className="wrap">{children}</div>
    </section>
  )
}

function Footer({ signup }: SignupProps) {
  const reveal = useReveal<HTMLDivElement>()
  return (
    <footer>
      <Section id="early-access">
        <FlowLines />
        <div className="beacon-mark" aria-hidden="true"><img width="42" src="/contexa.svg" alt="" /></div>
        <h2>Give your AI the <span className="accent-text">full context.</span></h2>
        <p>Join the waitlist for early access to Contexa.</p>
        <SignupButton signup={signup} />
      </Section>
      <div className="wrap footer-bar flex flex-wrap items-center justify-between" {...reveal}>
        <Brand />
        <div className="flex items-center gap-7">
          <a href={github}>GitHub <ArrowUpRight size={14} /></a>
          <a href="#tool-example" title="MCP tool example">Docs</a>
          <a href={`mailto:${import.meta.env.VITE_CONTACT_EMAIL || 'hello@contexa.dev'}`}>Contact</a>
          <a href="#home" className="back-top" aria-label="Back to top"><ArrowUp size={17} /></a>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const [paused, setPaused] = useState(false)
  const [joining, setJoining] = useState(false)
  const signup = () => setJoining(true)
  return (
    <div id="home" data-paused={paused}>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header signup={signup} paused={paused} toggle={() => setPaused(!paused)} />
      <main id="main">
        <Hero signup={signup} paused={paused || joining} />
        <Section id="problem"><Comparison /></Section>
        <Section id="how-it-works"><HowItWorks /></Section>
        <Section id="integrations"><Integrations /></Section>
        <Section id="tool-example"><ToolExample /></Section>
      </main>
      <Footer signup={signup} />
      {joining && <SignupDialog close={() => setJoining(false)} />}
    </div>
  )
}
