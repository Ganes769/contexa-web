import { Fragment, useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Check, Copy, RotateCcw, Terminal } from 'lucide-react'
import useReveal from '../useReveal'
import './ToolExample.css'

const request = {
  jsonrpc: '2.0',
  id: 1,
  method: 'tools/call',
  params: {
    name: 'explain_context',
    arguments: {
      repo: 'acme/api',
      file: 'src/exports/client.ts',
      symbol: 'EXPORT_TIMEOUT_MS',
    },
  },
}

const response = {
  jsonrpc: '2.0',
  id: 1,
  result: {
    content: [{
      type: 'text',
      text: 'Large exports can take 25s (ENG-217). The team agreed on a 30s timeout in #exports. PR #482 replaced the 10s default.',
    }],
  },
}

function Snippet({ title, data }: { title: string; data: object }) {
  const Direction = title === 'Request' ? ArrowUpRight : ArrowDownLeft
  const [message, setMessage] = useState('')
  const json = JSON.stringify(data, null, 2)
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 2000)
    return () => clearTimeout(timer)
  }, [message])

  async function copy() {
    try {
      await navigator.clipboard.writeText(json)
      setMessage('Copied')
    } catch {
      setMessage('Select the code to copy')
    }
  }

  return (
    <div className="snippet min-w-0 flex-1">
      <div className="code-title flex items-center justify-between">
        <div className="inline-flex items-center gap-2"><Direction size={18} />{title}</div>
        <button className="copy inline-flex items-center gap-2" onClick={copy} aria-label={`Copy ${title.toLowerCase()}`}>
          <span aria-live="polite">{message}</span>
          {message === 'Copied' ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <pre><code>{json.split('\n').map((line, i) => (
        <span className="json-line" key={i} style={{ animationDelay: `calc(var(--start) + ${i * 42}ms)` }}>
          {line.split(/("[^"]*":?)/g).map((chunk, index) =>
            chunk.startsWith('"')
              ? <span key={index} className={chunk.endsWith(':') ? 'key' : 'value'}>{chunk}</span>
              : <Fragment key={index}>{chunk}</Fragment>
          )}
        </span>
      ))}</code></pre>
    </div>
  )
}

export default function ToolExample() {
  const reveal = useReveal<HTMLDivElement>()
  const [replay, setReplay] = useState(0)
  return (
    <>
      <div className="section-title">
        <span className="eyebrow">Tool example</span>
        <h2>Inside a context lookup.</h2>
        <p>Call <code>explain_context</code> over MCP to trace a decision back to its source.</p>
      </div>
      <div className="code-block" {...reveal}>
        <div className="console-bar flex items-center">
          <span className="console-lights" aria-hidden="true" />
          <span className="console-name"><Terminal size={16} />explain_context</span>
          <button className="replay" onClick={() => setReplay(n => n + 1)}>
            <RotateCcw size={15} />Replay example
          </button>
        </div>
        <div className="exchange grid md:grid-cols-2" key={replay}>
          <Snippet title="Request" data={request} />
          <Snippet title="Response" data={response} />
        </div>
      </div>
    </>
  )
}
