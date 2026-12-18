import type { CSSProperties, PointerEvent } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { CircleDot, GitPullRequest, MessageSquareText, SquareCheck } from 'lucide-react'
import './HeroArt.css'

/** Isometric drawing. Both the core and the four sources share the same bevels. */
const face = 'M-19-69 Q0-80 19-69 L117-12 Q137 0 117 12 L19 69 Q0 80-19 69 L-117 12 Q-137 0-117-12Z'
const edge = 'M-127 0 Q-127 6-117 12 L-19 69 Q0 80 19 69 L117 12 Q127 6 127 0'
const side = edge + 'v21 Q127 27 117 33 L19 90 Q0 101-19 90 L-117 33 Q-127 27-127 21Z'

function Bevels() {
  return (
    <defs>
      <linearGradient id="side">
        <stop stopColor="#263438" />
        <stop offset=".026" stopColor="#435056" />
        <stop offset=".08" stopColor="#1b2228" />
        <stop offset=".4" stopColor="#10191e" />
        <stop offset=".47" stopColor="#202c32" />
        <stop offset=".5" stopColor="#35444b" />
        <stop offset=".54" stopColor="#141f24" />
        <stop offset=".9" stopColor="#0a1014" />
        <stop offset=".985" stopColor="#29353b" />
        <stop offset="1" stopColor="#111b20" />
      </linearGradient>
      <linearGradient id="tile" x1="0" y1="0" x2=".56" y2="1">
        <stop stopColor="#374147" />
        <stop offset=".45" stopColor="#21292f" />
        <stop offset="1" stopColor="#12181c" />
      </linearGradient>
      <linearGradient id="rim" x1="0" y1=".71" x2="1" y2=".36">
        <stop stopColor="#47595e" />
        <stop offset=".25" stopColor="#98a6a9" />
        <stop offset=".51" stopColor="#425055" />
        <stop offset=".88" stopColor="#788589" />
        <stop offset="1" stopColor="#3c5055" />
      </linearGradient>
      <linearGradient id="chip" x1=".16" y1="0" x2=".72" y2="1">
        <stop stopColor="#34484b" />
        <stop offset=".48" stopColor="#15252a" />
        <stop offset="1" stopColor="#0b171c" />
      </linearGradient>
      <linearGradient id="chip-rim">
        <stop stopColor="#affff4" />
        <stop offset=".11" stopColor="#47a290" />
        <stop offset=".36" stopColor="#b5f9ee" />
        <stop offset=".49" stopColor="#f1fffc" />
        <stop offset=".55" stopColor="#92efde" />
        <stop offset=".74" stopColor="#4c8a86" />
        <stop offset="1" stopColor="#b8fff1" />
      </linearGradient>
      <linearGradient id="glass">
        <stop stopColor="#30746f" />
        <stop offset=".04" stopColor="#97ffeb" />
        <stop offset=".1" stopColor="#1c6b67" />
        <stop offset=".39" stopColor="#104944" />
        <stop offset=".5" stopColor="#92ffee" />
        <stop offset=".54" stopColor="#1eb698" />
        <stop offset=".61" stopColor="#135450" />
        <stop offset=".86" stopColor="#0e413e" />
        <stop offset=".99" stopColor="#53bcaf" />
      </linearGradient>
      <radialGradient id="glow">
        <stop stopColor="#3bffd7" stopOpacity=".6" />
        <stop offset="1" stopColor="#26fcd8" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="trace-fade">
        <stop stopColor="var(--beam)" stopOpacity="0" />
        <stop offset=".2" stopColor="var(--beam)" stopOpacity=".24" />
        <stop offset=".5" stopColor="var(--beam)" />
      </linearGradient>
      <linearGradient id="packet">
        <stop stopColor="var(--beam)" stopOpacity="0" />
        <stop offset=".8" stopColor="var(--beam)" />
        <stop offset="1" stopColor="var(--spark)" />
      </linearGradient>
      <filter id="blur" x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="12" />
      </filter>
      <filter id="bloom" x="-50%" y="-100%" width="200%" height="300%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <g id="platform" strokeLinejoin="round">
        <path d={side} fill="url(#side)" stroke="#394248" strokeWidth="1.5" />
        <path d={edge} transform="translate(0 18)" fill="none" stroke="#000" strokeWidth="2" opacity=".6" />
        <path d={face} fill="url(#tile)" stroke="url(#rim)" strokeWidth="2" />
        <path d={face} fill="none" transform="scale(.94)" stroke="#ffffff" strokeOpacity=".08" />
      </g>
    </defs>
  )
}

const sources = [
  { name: 'github', size: 56, x: 130, y: 155, label: 'PR #482', Icon: GitPullRequest },
  { name: 'slack', size: 53, x: 610, y: 155, label: '#exports', Icon: MessageSquareText },
  { name: 'jira', size: 72, x: 610, y: 430, label: 'SEC-84', Icon: SquareCheck },
  { name: 'linear', size: 55, x: 130, y: 430, label: 'ENG-217', Icon: CircleDot },
]

function Source({ name, size, x, y, label, Icon }: typeof sources[number]) {
  const upper = y < 322
  const angle = upper ? 30 : -30
  const line = upper ? 'M-156 -120 0 -30V0L240 137' : 'M-156 114 0 24V0L240 -138'
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`translate(0 30) scale(${x < 370 ? 1 : -1} 1)`}>
        <path d={line} stroke="url(#trace-fade)" strokeWidth="7" filter="url(#bloom)" opacity=".22" />
        <path d={line} stroke="url(#trace-fade)" strokeWidth="1.6" />
        <g transform={`rotate(${angle})`}>
          <g className="packet">
            <path d="M-72 0H0" stroke="url(#packet)" strokeWidth="4" />
            <circle r="18" fill="url(#glow)" />
            <circle r="4" fill="var(--spark)" />
          </g>
        </g>
      </g>
      <g transform="scale(.59 .62)">
        <path d={face} transform="translate(0 47)" fill="var(--chip-shadow)" filter="url(#blur)" />
        <path d={face} transform="translate(0 43)" stroke="var(--trace)" strokeWidth="1.25" />
        <path d={edge} transform="translate(0 32)" stroke="#50ffde" strokeWidth="6" filter="url(#blur)" opacity=".48" />
        <path className="tile-light" d={edge} transform="translate(0 23)" stroke="#50ffde" strokeWidth="10" filter="url(#bloom)" />
      </g>
      <g className="tile-lift">
        <g transform="scale(.59 .62)">
          <use href="#platform" />
          <path className="tile-light" d={face} stroke="url(#chip-rim)" strokeWidth="3" />
        </g>
        <image
          href={`/logos/${name}.svg`}
          className={`tile-logo logo-${name}`}
          x={-size / 2} y={-size / 2} width={size} height={size}
          transform="scale(1 .79)"
        />
      </g>
      <g transform={`translate(0 ${upper ? -99 : 108})`}>
        <g className="source-tag">
          <path d={upper ? 'M0 17v18' : 'M0 -17v-16'} stroke="var(--beam)" strokeWidth="1.5" />
          <g className="tag-content">
            <rect x="-66" y="-18" width="132" height="36" rx="9" fill="var(--surface)" stroke="var(--beam)" strokeOpacity=".48" />
            <Icon x="-52" y="-9" width="18" height="18" color="var(--accent)" />
            <text x="13" y="5.5" textAnchor="middle" fill="var(--fg)">{label}</text>
          </g>
        </g>
      </g>
    </g>
  )
}

function Core() {
  return (
    <g transform="translate(370 256)">
      <ellipse cy="77" rx="218" ry="135" fill="url(#glow)" opacity=".33" />
      <path d={face} transform="translate(0 124) scale(1.06)" fill="var(--chip-shadow)" filter="url(#blur)" />
      <path d={face} transform="translate(0 118) scale(1.11)" fill="none" stroke="var(--trace)" />
      <g transform="translate(0 118)">
        <path className="core-ring" d={face} stroke="var(--beam)" strokeWidth="1.4" />
      </g>
      <g className="core-stack">
        <use href="#platform" y="86" />
        {[63, 22].map((offset) => (
          <g key={offset} transform={`translate(0 ${offset})`}>
            <g transform="translate(0 1) scale(.95 1)">
              <path d={side} stroke="#78ffe4" fill="url(#glass)" />
              <path d={edge} transform="translate(0 15)" stroke="#32ffcd" strokeWidth="26" fill="none" filter="url(#blur)" />
              <path d={edge} transform="translate(0 16)" stroke="#62ffda" strokeWidth="6" fill="none" filter="url(#bloom)" />
              <path d={edge} transform="translate(0 17)" stroke="#c4fff3" strokeWidth="2" fill="none" />
            </g>
            <use href="#platform" y="-22" />
            <path d={side} transform="translate(0 -22)" fill="url(#glass)" opacity=".14" />
            <path d={edge} transform="translate(0 -2)" stroke="#6fffe5" strokeWidth=".9" fill="none" />
            <g transform="matrix(1 .58 0 1 -104 -5)">
              {[0, 8, 16].map((x) => <circle key={x} cx={x} cy="0" r="1.8" fill="#61ffdc" />)}
            </g>
            <g transform="matrix(1 -.58 0 1 67 17)">
              <path d="M0 0H38" stroke="#060f10" strokeDasharray="2 3" strokeWidth="9" />
            </g>
          </g>
        ))}
        <path d={face} fill="url(#chip)" stroke="url(#chip-rim)" strokeWidth="1.65" />
        <path d={face} transform="scale(.945)" fill="none" stroke="#b5ffef" strokeOpacity=".24" />
        <path d={face} transform="scale(.9)" fill="none" stroke="#b5ffef" strokeOpacity=".14" strokeDasharray="1 5" />
        <ellipse className="core-light" rx="112" ry="64" fill="url(#glow)" opacity=".32" />
        <g transform="translate(-44 -34) scale(1 .685)">
          <image href="/contexa.svg" width="88" height="97" opacity=".6" filter="url(#blur)" />
          <image href="/contexa.svg" width="88" height="97" className="core-logo" />
        </g>
      </g>
    </g>
  )
}

const circuit = [
  'M-10 172 55 209H114L195 256H239L370 332',
  'M-10 232 52 268H118L218 326H370',
  'M-10 390 80 338H145L227 291H290',
  'M-10 479 125 401H186L288 342',
  'M71-10 278 110V145L374 201',
  'M128-10 313 97V151L409 207',
  'M316 315 230 365V409L19 531',
  'M245 320 267 333V444L49 570',
  'M300 378V474L216 523V610',
]

function Circuit() {
  return (
    <>
      <defs>
        <pattern id="grid" width="72" height="42" patternUnits="userSpaceOnUse" x="10" y="7">
          <path d="M0 0 72 42 M0 42 72 0" stroke="var(--mesh)" strokeWidth=".8" />
          <circle cx="36" cy="21" r="1.35" fill="var(--trace)" />
        </pattern>
        <radialGradient id="fade">
          <stop offset=".28" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="circuit-fade" maskUnits="userSpaceOnUse" x="-140" y="-10" width="1020" height="640">
          <ellipse cx="370" cy="310" rx="508" ry="315" fill="url(#fade)" />
        </mask>
      </defs>
      <g mask="url(#circuit-fade)">
        <path fill="url(#grid)" d="M-140-10H880V630H-140z" />
        {[false, true].map((mirror) => (
          <g key={String(mirror)} transform={mirror ? 'translate(740 0) scale(-1 1)' : undefined}>
            {circuit.map((path) => (
              <path key={path} d={path} fill="none" stroke="var(--trace)" strokeWidth=".9" />
            ))}
          </g>
        ))}
        {[[81, 209], [186, 254], [82, 338], [213, 417], [268, 444], [313, 105],
          [458, 179], [525, 230], [682, 266], [657, 338], [552, 401], [440, 473], [278, 145]].map(([x, y]) => (
          <g className="circuit-node" key={x} transform={`translate(${x} ${y})`}>
            <circle r="14" fill="url(#glow)" opacity=".55" />
            <circle r="2.8" fill="var(--beam)" />
            <circle r="1.5" fill="var(--spark)" />
          </g>
        ))}
      </g>
    </>
  )
}

export default function HeroArt({ paused }: { paused: boolean }) {
  const reduced = useReducedMotion()
  const x = useSpring(0, { stiffness: 95, damping: 18 })
  const y = useSpring(0, { stiffness: 95, damping: 18 })

  function follow(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType !== 'mouse' || reduced || paused) return
    const bounds = event.currentTarget.getBoundingClientRect()
    x.set(((event.clientX - bounds.left) / bounds.width - .5) * 26)
    y.set(((event.clientY - bounds.top) / bounds.height - .5) * 18)
  }

  return (
    <svg className="hero-art" viewBox="0 0 740 620" fill="none" aria-hidden="true"
      onPointerMove={follow} onPointerLeave={() => { x.set(0); y.set(0) }}>
      <Bevels />
      <Circuit />
      <motion.g style={{ x, y }}>
        <g transform="translate(370 320) scale(1 .58)">
          <circle r="206" stroke="var(--trace)" strokeDasharray="2 8" strokeWidth="2" />
          <circle r="184" stroke="var(--trace)" />
          <circle className="scan" r="184" pathLength="100" stroke="var(--beam)" strokeWidth="2" strokeDasharray="7 43" />
        </g>
        {sources.map((source, index) => (
          <g key={source.name} style={{ '--phase': index } as CSSProperties}>
            <Source {...source} />
          </g>
        ))}
        <Core />
      </motion.g>
    </svg>
  )
}
