import type { ReactNode } from 'react'
import { docs, github } from '../home/ui'
import '../home/home.css'
import './legal.css'

export default function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="home">
      <header className="cx-header" data-scrolled="true">
        <div className="cx-wrap cx-header-inner">
          <a className="cx-brand" href="/" aria-label="Contexa home">
            <img src="/contexa.svg" width="18" height="18" alt="" />
            Contexa
          </a>
          <nav className="lg-nav" aria-label="Main">
            <a href={docs}>Docs</a>
            <a href="/support">Support</a>
            <a href="/privacy">Privacy</a>
          </nav>
        </div>
      </header>
      <main className="lg-main">
        <h1>{title}</h1>
        <p className="lg-intro">{intro}</p>
        {children}
      </main>
      <footer className="lg-main lg-footer">
        <span>© {new Date().getFullYear()} Contexa</span>
        <a href={github} target="_blank" rel="noreferrer">GitHub</a>
      </footer>
    </div>
  )
}
