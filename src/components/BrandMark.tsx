interface BrandMarkProps {
  className?: string
}

export function BrandMark({ className = 'h-7 w-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M26 8H54L42 20H38L23 35L11 23L26 8Z" fill="currentColor" />
      <path d="M38 56H10L22 44H26L41 29L53 41L38 56Z" fill="currentColor" />
    </svg>
  )
}
