export function Brand({ href = '#home' }: { href?: string }) {
  return (
    <a className="brand inline-flex items-center" href={href} aria-label="Contexa home">
      <img className="brand-mark" src="/contexa.svg" width="30" height="33" alt="" />
      Contexa
    </a>
  )
}
