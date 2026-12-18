import { Fragment, useEffect, useState } from 'react'
import { Check, Copy, Terminal } from 'lucide-react'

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
        <div className="inline-flex items-center gap-2"><Terminal size={16} />{title}</div>
        <button className="copy inline-flex items-center gap-2" onClick={copy} aria-label={`Copy ${title.toLowerCase()}`}>
          <span aria-live="polite">{message}</span>
          {message === 'Copied' ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <pre><code>{json.split(/("[^"]*":?)/g).map((chunk, index) =>
        chunk.startsWith('"')
          ? <span key={index} className={chunk.endsWith(':') ? 'key' : 'value'}>{chunk}</span>
          : <Fragment key={index}>{chunk}</Fragment>
      )}</code></pre>
    </div>
  )
}

export default function ToolExample() {
  return (
    <>
      <div className="section-title">
        <span className="eyebrow">Tool example</span>
        <h2>Inside a context lookup.</h2>
        <p>Building a coding assistant? Call <code>explain_context</code> over MCP to trace a decision back to its source.</p>
      </div>
      <div className="panel code-block flex flex-col md:flex-row">
        <Snippet title="Request" data={request} />
        <Snippet title="Response" data={response} />
      </div>
    </>
  )
}
