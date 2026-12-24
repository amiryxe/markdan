export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <path
        fill="var(--accent-text)"
        d="M8.15 18.4V5.35h2.4L16 12.15l5.45-6.8h2.4V18.4h-2.25V8.85L16.95 14.7h-1.9L10.4 8.85V18.4H8.15z"
      />
      <path
        fill="var(--accent-text)"
        d="M9.55 16.55h12.9l1.35 7.15c.16.86-.5 1.65-1.38 1.65H9.58c-.88 0-1.54-.79-1.38-1.65l1.35-7.15z"
      />
      <path fill="var(--accent)" d="M12.15 18.55h7.7l.7 3.85h-9.1l.7-3.85z" opacity="0.22" />
      <path
        fill="var(--mark)"
        d="M8.15 14.85h15.7c.52 0 .84.5.66.98l-.22.54H7.71l-.22-.54c-.18-.48.14-.98.66-.98z"
      />
    </svg>
  )
}
