import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import {
  ArrowDown, ArrowRight, ArrowUpRight, Cable, GitFork, Menu, MessageSquareText,
  Moon, Pause, Play, Sparkles, Sun, X,
} from 'lucide-react'
import HeroArt from './components/HeroArt'
import SignupDialog from './components/SignupDialog'
import Integrations from './components/Integrations'
import ToolExample from './components/ToolExample'

const github = 'https://github.com/Ganes769/contexa'
const nav = [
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

function Header({ signup }: SignupProps) {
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
              {name}{href === github && <ArrowUpRight size={15} />}
            </a>
          ))}
        </nav>
        <div className="header-actions flex items-center">
          <ThemeToggle />
          <button className="button header-cta" onClick={() => { setOpen(false); signup() }}>
            Get early access
          </button>
          <button className="icon-button menu" id="menu-toggle" aria-controls="navigation"
            aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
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

function Hero({ signup }: SignupProps) {
  const hero = useRef<HTMLDivElement>(null)
  const inView = useInView(hero)
  const [paused, setPaused] = useState(false)
  return (
    <section aria-labelledby="headline">
      <div className="hero relative isolate" ref={hero} data-paused={paused || !inView}>
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <div className="badge inline-flex items-center"><span />Now in early access</div>
            <h1 id="headline">
              <span className="headline-line">Your AI knows code.</span>{' '}
              <span className="headline-line">It’s missing <span className="accent-text">context.</span></span>
            </h1>
            <p>Contexa is an MCP server that connects pull requests, tickets, and Slack threads so your AI coding assistant understands the decisions behind your code.</p>
            <div className="hero-buttons flex items-center gap-3.5">
              <SignupButton signup={signup} />
              <a className="button secondary" href="#how-it-works">
                See how it works <ArrowDown size={17} />
              </a>
            </div>
          </div>
          <HeroArt />
          <button className="icon-button motion-toggle" onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Play animation' : 'Pause animation'} title={paused ? 'Play animation' : 'Pause animation'}>
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </div>
      <div className="compatibility">
        <div className="wrap client-row flex items-center justify-between">
          <span className="client-label">Works with</span>
          {clients.map(([id, name]) => (
            <span className={`client client-${id}`} key={id}>
              <img src={`/logos/${id}.svg`} alt="" />{name}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

const scenarios = [
  {
    question: 'Why is the export timeout set to 30 seconds?',
    before: 'It’s probably a reasonable default for slow network connections.',
    after: 'Large exports take up to 25 seconds. After three customers hit the old 10-second limit, PR #482 raised it to 30 seconds.',
    sources: [['github', 'PR #482'], ['linear', 'ENG-217'], ['slack', '#exports']],
  },
  {
    question: 'What’s blocking the SSO rollout?',
    before: 'The SSO feature flag is disabled. You may need to enable it.',
    after: 'Security is reviewing how SAML groups map to admin roles. The team agreed to keep the flag off until SEC-84 is closed.',
    sources: [['jira', 'SEC-84'], ['slack', '#auth-rollout']],
  },
]

function Problems() {
  return (
    <>
      <div className="section-title">
        <span className="eyebrow">The context gap</span>
        <h2>Same question. Better answers.</h2>
      </div>
      <div className="grid gap-5 md:grid-cols-2 md:gap-y-0">
        {scenarios.map(({ question, before, after, sources }) => (
          <article className="comparison panel flex flex-col md:row-span-3 md:grid md:grid-rows-subgrid" key={question}>
            <h3 className="flex items-start gap-3">
              <MessageSquareText className="mt-1 shrink-0" size={19} />{question}
            </h3>
            <div className="before response">
              <h4>Without Contexa</h4>
              <p>{before}</p>
            </div>
            <div className="after response flex flex-1 flex-col">
              <h4 className="flex items-center gap-2">
                <img className="brand-mark" width="16" src="/contexa.svg" alt="" />With Contexa
              </h4>
              <p>{after}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-6">
                {sources.map(([source, label]) => (
                  <span className="reference inline-flex items-center gap-1.5" key={source}>
                    <img src={`/logos/${source}.svg`} className={`logo-${source}`} alt={source} />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

const steps = [
  { Icon: Cable, title: 'Connect your tools', text: 'Connect GitHub, Slack, and your issue tracker to Contexa, then add the MCP server to your coding assistant.' },
  { Icon: GitFork, title: 'Contexa links the context', text: 'Contexa follows ticket IDs, pull request links, and thread references to connect each code change to the discussion behind it.' },
  { Icon: Sparkles, title: 'Ask your assistant', text: 'Ask a question in your editor and your assistant can cite the original ticket, pull request, and Slack thread in its answer.' },
]

function HowItWorks() {
  const reduced = useReducedMotion()
  return (
    <>
      <div className="section-title">
        <span className="eyebrow">How it works</span>
        <h2>From scattered tools to one answer.</h2>
      </div>
      <ol className="steps grid md:grid-cols-3">
        {steps.map(({ Icon, title, text }, index) => (
          <motion.li key={title} initial={reduced ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: .26, delay: index * .065 }}>
            <div className="flex items-center justify-between">
              <span className="step-icon"><Icon size={23} /></span>
              <span className="step-num font-mono">0{index + 1}</span>
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </motion.li>
        ))}
      </ol>
    </>
  )
}

function Section({ id, children }: { id: string; children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <section id={id} className="page-section">
      <motion.div className="wrap" initial={reduced ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -30px' }}>
        {children}
      </motion.div>
    </section>
  )
}

function Footer({ signup }: SignupProps) {
  return (
    <footer>
      <Section id="early-access">
        <h2>Give your AI the <span className="accent-text">full context.</span></h2>
        <p>Join the waitlist for early access to Contexa.</p>
        <SignupButton signup={signup} />
      </Section>
      <div className="wrap footer-bar flex flex-wrap items-center justify-between">
        <Brand />
        <div className="flex items-center gap-7">
          <a href={github}>GitHub <ArrowUpRight size={14} /></a>
          <a href="#tool-example" title="MCP tool example">Docs</a>
          <a href={`mailto:${import.meta.env.VITE_CONTACT_EMAIL || 'hello@contexa.dev'}`}>Contact</a>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const [joining, setJoining] = useState(false)
  const signup = () => setJoining(true)
  return (
    <div id="home">
      <a href="#main" className="skip-link">Skip to content</a>
      <Header signup={signup} />
      <main id="main">
        <Hero signup={signup} />
        <Section id="problem"><Problems /></Section>
        <Section id="how-it-works"><HowItWorks /></Section>
        <Section id="integrations"><Integrations /></Section>
        <Section id="tool-example"><ToolExample /></Section>
      </main>
      <Footer signup={signup} />
      {joining && <SignupDialog close={() => setJoining(false)} />}
    </div>
  )
}
