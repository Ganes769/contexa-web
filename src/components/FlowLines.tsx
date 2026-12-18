/** Each curve fans out from the same waist. The moving strokes follow the strands. */
export default function FlowLines() {
  return (
    <svg className="flow-lines" viewBox="0 0 1440 400" preserveAspectRatio="none" fill="none" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => {
        const d = `M-20 ${105 + i * 11} C340 ${300 - i * 9} 380 ${355 + i * 3} 730 310 S1190 ${20 + i * 14} 1460 ${132 - i * 6}`
        return (
          <g key={i}>
            <path d={d} stroke="currentColor" strokeWidth=".8" opacity=".23" />
            {i % 5 === 0 && <path className="flow-spark" d={d} stroke="var(--beam)" strokeWidth="2"
              strokeLinecap="round" pathLength="100" strokeDasharray="5 95" style={{ animationDelay: `-${i * .73}s` }} />}
          </g>
        )
      })}
    </svg>
  )
}
