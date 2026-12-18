import { useRef } from 'react'
import { useInView } from 'framer-motion'

// Start each illustration when it reaches the viewport, even in a stacked mobile layout.
export default function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const visible = useInView(ref, { once: true, margin: '0px 0px -60px' })
  return { ref, 'data-reveal': visible }
}
