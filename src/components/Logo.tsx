export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 10.5C15.5 7.2 13 5.2 10.2 5.4C10.5 8.4 12.7 10.5 16 10.5Z" fill="var(--logo-leaf-left, #0f766e)" />
      <path d="M16 10.5C16.5 7.2 19 5.2 21.8 5.4C21.5 8.4 19.3 10.5 16 10.5Z" fill="var(--logo-leaf-right, #14b8a6)" />
      <path
        d="M12.4 10.8H19.6C19.4 12.1 20.1 13.1 21.4 14.4C23 16 23.8 18 23.8 20.3C23.8 24.4 21.2 27.6 19.2 28.4H12.8C10.8 27.6 8.2 24.4 8.2 20.3C8.2 18 9 16 10.6 14.4C11.9 13.1 12.6 12.1 12.4 10.8Z"
        fill="var(--logo-vase, #c86b4a)"
      />
      <path
        d="M12.1 23.8V17.4L16 21L19.9 17.4V23.8"
        stroke="var(--logo-m, #fafaf9)"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
