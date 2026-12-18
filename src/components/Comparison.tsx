import { useState } from 'react'
import { Bot, Clock3, FileCode2, LockKeyhole, MessageSquareText, RefreshCw, RotateCcw, X } from 'lucide-react'
import useReveal from '../useReveal'
import './Comparison.css'

const examples = [
  {
    label: 'Export timeout', Icon: Clock3,
    question: 'Why is the export timeout set to 30 seconds?',
    before: 'It’s probably a reasonable default for slow network connections.',
    after: 'Large exports take up to 25 seconds. After three customers hit the old 10-second limit, PR #482 raised it to 30 seconds.',
    sources: [
      ['github', 'PR #482', 'Raise EXPORT_TIMEOUT_MS from 10,000 to 30,000 for large exports.'],
      ['linear', 'ENG-217', 'Three customers reported failed exports. The largest file took 25 seconds to generate.'],
      ['slack', '#exports', 'Let’s give the slowest export five seconds of headroom and set the limit to 30.'],
    ],
  },
  {
    label: 'SSO rollout', Icon: LockKeyhole,
    question: 'What’s blocking the SSO rollout?',
    before: 'The SSO feature flag is disabled. You may need to enable it.',
    after: 'Security is reviewing how SAML groups map to admin roles. The team agreed to keep the flag off until SEC-84 is closed.',
    sources: [
      ['jira', 'SEC-84', 'Verify that only approved SAML groups can grant admin privileges.'],
      ['slack', '#auth-rollout', 'Keep SSO disabled until Security signs off on SEC-84.'],
    ],
  },
  {
    label: 'Webhook retries', Icon: RefreshCw,
    question: 'Why do we retry a webhook only twice?',
    before: 'This likely keeps request volume low when the receiving service is down.',
    after: 'The billing provider counts every retry toward its rate limit. After the April outage, PR #521 capped retries at two and moved failed events to a replay queue.',
    sources: [
      ['github', 'PR #521', 'Enqueue the event for manual replay after the second retry fails.'],
      ['linear', 'BIL-91', 'Repeated webhook deliveries exhausted the provider’s rate limit during the April outage.'],
    ],
  },
]

export default function Comparison() {
  const reveal = useReveal<HTMLDivElement>()
  const [selected, setSelected] = useState(0)
  const [source, setSource] = useState<number | null>(null)
  const [replay, setReplay] = useState(0)
  const example = examples[selected]

  function show(index: number) {
    setSelected(index)
    setSource(null)
    setReplay(count => count + 1)
  }

  return (
    <>
      <div className="section-title">
        <span className="eyebrow">Interactive demo</span>
        <h2>Same question. <span className="accent-text">Better answers.</span></h2>
      </div>
      <div className="examples flex justify-center" role="group" aria-label="Choose an example">
        {examples.map(({ label, Icon }, i) => (
          <button key={label} onClick={() => show(i)} aria-pressed={selected === i}>
            <Icon size={16} />{label}
          </button>
        ))}
      </div>
      <div className="comparison" {...reveal} aria-live="polite">
        <div className="question flex items-center">
          <MessageSquareText size={22} className="text-accent shrink-0" />
          <h3 key={replay}>{example.question}</h3>
          <button className="icon-button" onClick={() => show(selected)} aria-label="Replay answers" title="Replay answers">
            <RotateCcw size={18} />
          </button>
        </div>
        <div className="answers grid md:grid-cols-2" key={replay}>
          <article className="response before">
            <h4><Bot size={21} />Without Contexa</h4>
            <p>{example.before}</p>
            <div className="code-only"><FileCode2 size={15} />Code only</div>
          </article>
          <article className="response after">
            <h4><img height="22" width="20" src="/contexa.svg" alt="" />With Contexa</h4>
            <p>{example.after.split(' ').map((word, i) => (
              <span key={i} style={{ animationDelay: `${250 + i * 26}ms` }}>{word} </span>
            ))}</p>
            <div className="references flex flex-wrap gap-2">
              {example.sources.map(([id, label], i) => (
                <button key={label} className="reference" aria-expanded={source === i}
                  onClick={() => setSource(source === i ? null : i)}>
                  {source === i ? <X size={15} /> : <img src={`/logos/${id}.svg`} className={`logo-${id}`} alt="" />}
                  <span className="sr-only">{id} </span>{label}
                </button>
              ))}
            </div>
            {source !== null && <blockquote key={source}>{example.sources[source][2]}</blockquote>}
          </article>
        </div>
      </div>
    </>
  )
}
