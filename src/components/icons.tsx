import type { ReactNode } from 'react'

function Svg({ children, size = 15 }: { children: ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

export function IconSidebar() {
  return (
    <Svg>
      <rect x="2.2" y="2.6" width="11.6" height="10.8" rx="1.6" />
      <path d="M6.2 2.6v10.8" />
    </Svg>
  )
}

export function IconOutline() {
  return (
    <Svg>
      <path d="M3 4.2h10M3 8h10M3 11.8h7" />
    </Svg>
  )
}

export function IconMore() {
  return (
    <Svg>
      <circle cx="3.4" cy="8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="8" cy="8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12.6" cy="8" r="0.9" fill="currentColor" stroke="none" />
    </Svg>
  )
}

export function IconSettings() {
  return (
    <Svg>
      <circle cx="8" cy="8" r="2.1" />
      <path d="M8 2.4v1.5M8 12.1v1.5M2.4 8h1.5M12.1 8h1.5M4.05 4.05l1.06 1.06M10.9 10.9l1.05 1.05M11.95 4.05 10.9 5.1M5.1 10.9 4.05 11.95" />
    </Svg>
  )
}

export function IconUndo() {
  return (
    <Svg>
      <path d="M4.2 6.2H9a3.2 3.2 0 1 1 0 6.4H6.4" />
      <path d="M6.3 3.8 4 6.2l2.3 2.3" />
    </Svg>
  )
}

export function IconRedo() {
  return (
    <Svg>
      <path d="M11.8 6.2H7a3.2 3.2 0 1 0 0 6.4h2.6" />
      <path d="M9.7 3.8 12 6.2 9.7 8.5" />
    </Svg>
  )
}

export function IconLink() {
  return (
    <Svg>
      <path d="M6.6 9.4 9.4 6.6" />
      <path d="M7.2 4.8 8.4 3.6a2.3 2.3 0 0 1 3.3 3.3L10.5 8" />
      <path d="M8.8 11.2 7.6 12.4a2.3 2.3 0 1 1-3.3-3.3L5.5 8" />
    </Svg>
  )
}

export function IconImage() {
  return (
    <Svg>
      <rect x="2.4" y="3.2" width="11.2" height="9.6" rx="1.5" />
      <circle cx="6" cy="6.4" r="1" />
      <path d="m4.2 11.2 2.5-2.6 1.8 1.7 1.6-1.8 2.1 2.7" />
    </Svg>
  )
}

export function IconQuote() {
  return (
    <Svg>
      <path d="M4.2 10.6c0-2.4 1.2-4 3.2-4.8" />
      <path d="M8.8 10.6c0-2.4 1.2-4 3.2-4.8" />
      <path d="M3.6 10.6h2.4V13H3.6zM8.2 10.6h2.4V13H8.2z" />
    </Svg>
  )
}

export function IconList() {
  return (
    <Svg>
      <path d="M6.2 4.2H13M6.2 8H13M6.2 11.8H13" />
      <circle cx="3.4" cy="4.2" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="3.4" cy="8" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="3.4" cy="11.8" r="0.7" fill="currentColor" stroke="none" />
    </Svg>
  )
}

export function IconNumbered() {
  return (
    <Svg>
      <path d="M6.4 4.2H13M6.4 8H13M6.4 11.8H13" />
      <path d="M3.1 3.4h1.1v2.2M2.8 11.2h1.8M2.8 12.6h1.8" />
    </Svg>
  )
}

export function IconTask() {
  return (
    <Svg>
      <rect x="2.6" y="2.8" width="4.2" height="4.2" rx="0.8" />
      <path d="m3.5 4.9 1.1 1.1 1.8-2" />
      <path d="M8.4 5h5M3.2 11.2h9.8" />
    </Svg>
  )
}

export function IconTable() {
  return (
    <Svg>
      <rect x="2.4" y="3" width="11.2" height="10" rx="1.3" />
      <path d="M2.4 6.4h11.2M2.4 9.6h11.2M6.2 3v10M9.8 3v10" />
    </Svg>
  )
}

export function IconFind() {
  return (
    <Svg>
      <circle cx="7" cy="7" r="3.3" />
      <path d="m9.5 9.5 3.1 3.1" />
    </Svg>
  )
}
