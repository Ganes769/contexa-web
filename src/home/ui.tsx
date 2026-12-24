import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy } from 'lucide-react'

export const github = 'https://github.com/Ganes769/contexa'
export const docs = '/docs'

export const ease = [0.22, 1, 0.36, 1] as const

/** One quiet entrance per block: fade and a short rise, once. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -80px' }}
      transition={{ duration: 0.6, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const timer = window.setTimeout(() => setState('idle'), 1800)
    return () => clearTimeout(timer)
  }, [state])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  return (
    <button type="button" className="cx-copy" onClick={copy} aria-label={label}>
      <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'failed' ? 'Select to copy' : ''}</span>
      {state === 'copied' ? <Check size={14} /> : <Copy size={14} />}
    </button>
  )
}

/** Tiny tokenizer for the JSON and shell snippets on this page. */
export function Highlight({ code }: { code: string }) {
  const parts = code.split(/("(?:[^"\\]|\\.)*"(?:\s*:)?|\b\d+\b|(?<![\w/.<-])--?[a-z][a-z-]*|#.*$)/gm)
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null
        let kind = ''
        if (part.startsWith('"')) kind = /:\s*$/.test(part) ? 'k' : 's'
        else if (/^\d+$/.test(part)) kind = 'n'
        else if (part.startsWith('#')) kind = 'c'
        else if (part.startsWith('-')) kind = 'f'
        return kind ? <span key={i} className={`tok-${kind}`}>{part}</span> : part
      })}
    </>
  )
}

export function Logo({ name, size = 16 }: { name: string; size?: number }) {
  return <img className={`cx-logo cx-logo-${name}`} src={`/logos/${name}.svg`} width={size} height={size} alt="" />
}
