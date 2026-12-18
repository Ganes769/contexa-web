import { Check, GitPullRequest, Sparkles } from 'lucide-react'
import useReveal from '../useReveal'
import './HowItWorks.css'

function Connect() {
  return (
    <div className="connections">
      {['GitHub', 'Slack', 'Linear'].map((name, i) => (
        <div key={name} style={{ animationDelay: `${.25 + .27 * i}s` }}>
          <img src={`/logos/${name.toLowerCase()}.svg`} className={`logo-${name.toLowerCase()}`} alt="" />
          {name}
          <span><Check size={12} /></span>
        </div>
      ))}
    </div>
  )
}

function Link() {
  return (
    <div className="graph">
      <svg viewBox="0 0 280 180" fill="none">
        <path d="M140 90C82 90 115 26 65 26M140 90C198 90 165 26 215 26M140 90C82 90 115 154 65 154M140 90C198 90 165 154 215 154" />
      </svg>
      <img className="graph-core" width="52" src="/contexa.svg" alt="" />
      <span><img src="/logos/github.svg" className="logo-github" alt="" />PR #482</span>
      <span><img src="/logos/linear.svg" alt="" />ENG-217</span>
      <span><img src="/logos/slack.svg" alt="" />#exports</span>
      <span><GitPullRequest size={15} />client.ts</span>
    </div>
  )
}

function Ask() {
  return (
    <div className="chat-preview">
      <div>Why a 30s timeout?</div>
      <div><Sparkles size={17} /><span>Large exports take up to 25s.<br /><b>PR #482</b> raised the limit.</span></div>
      <div><Check size={15} />3 sources linked</div>
    </div>
  )
}

const steps = [
  { Art: Connect, title: 'Connect your tools', text: 'Connect GitHub, Slack, and your issue tracker. Add the Contexa MCP server to your coding assistant.' },
  { Art: Link, title: 'Link the evidence', text: 'Contexa follows ticket IDs, pull request links, and thread references to find the discussion behind each change.' },
  { Art: Ask, title: 'Ask your assistant', text: 'Ask a question in your editor. Your assistant can explain the decision and cite the original sources.' },
]

export default function HowItWorks() {
  return (
    <>
      <div className="section-title">
        <span className="eyebrow">How it works</span>
        <h2>From scattered tools to <span className="accent-text">one answer.</span></h2>
      </div>
      <ol className="steps grid md:grid-cols-3">
        {steps.map((step, i) => <Step key={step.title} {...step} index={i} />)}
      </ol>
    </>
  )
}

function Step({ Art, title, text, index }: typeof steps[number] & { index: number }) {
  const reveal = useReveal<HTMLLIElement>()
  return (
    <li {...reveal}>
      <div className="step-art" aria-hidden="true"><Art /></div>
      <div className="step-detail">
        <div className="step-number">Step 0{index + 1}</div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </li>
  )
}
