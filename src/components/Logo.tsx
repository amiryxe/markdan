export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <path
        fill="var(--accent-text)"
        d="M6.4 23.2V8.8h3.3l6.3 9.1 6.3-9.1h3.3v14.4h-3.2v-8.7l-5.3 7.6h-2.2L9.6 14.5v8.7H6.4z"
      />
      <path
        fill="var(--mark)"
        d="M8.2 25.4h15.6c.4 0 .6.5.3.8l-1.5 1.3H9.4L7.9 26.2c-.3-.3-.1-.8.3-.8z"
      />
    </svg>
  )
}
