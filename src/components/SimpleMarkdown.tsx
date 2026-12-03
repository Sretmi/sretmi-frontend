interface SimpleMarkdownProps {
  content: string
}

export function SimpleMarkdown({ content }: SimpleMarkdownProps) {
  const blocks = content.replace(/\r\n/g, '\n').split(/\n{2,}/)

  return (
    <div className="space-y-4 text-base leading-relaxed text-ink">
      {blocks.map((rawBlock, index) => {
        const block = rawBlock.trim()
        if (!block) {
          return null
        }

        if (block.startsWith('```') && block.endsWith('```')) {
          const lines = block.split('\n')
          const code = lines.slice(1, -1).join('\n')
          return (
            <pre
              key={index}
              className="overflow-x-auto rounded-lg border border-line bg-surface-muted p-4 font-mono text-xs text-ink"
            >
              <code>{code}</code>
            </pre>
          )
        }

        if (block.startsWith('### ')) {
          return (
            <h3 key={index} className="pt-2 text-lg font-medium tracking-[-0.015em] text-ink">
              {block.slice(4)}
            </h3>
          )
        }

        if (block.startsWith('## ')) {
          return (
            <h2 key={index} className="pt-4 text-xl font-medium tracking-[-0.025em] text-ink">
              {block.slice(3)}
            </h2>
          )
        }

        if (block.startsWith('# ')) {
          return (
            <h2 key={index} className="pt-4 text-2xl font-medium tracking-[-0.025em] text-ink">
              {block.slice(2)}
            </h2>
          )
        }

        const lines = block.split('\n')
        if (lines.every((line) => line.trim().startsWith('- ') || line.trim().startsWith('* '))) {
          return (
            <ul key={index} className="list-disc space-y-1.5 pl-5 text-ink-muted">
              {lines.map((line, itemIdx) => (
                <li key={itemIdx}>{line.trim().slice(2)}</li>
              ))}
            </ul>
          )
        }

        return (
          <p key={index} className="whitespace-pre-line text-ink-muted">
            {block}
          </p>
        )
      })}
    </div>
  )
}
