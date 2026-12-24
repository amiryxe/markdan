import type { ReactNode } from 'react'

function Svg({ children, size = 15, viewBox = '0 0 16 16', strokeWidth = 1.45 }: { children: ReactNode; size?: number; viewBox?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
    <Svg size={16} viewBox="0 0 24 24" strokeWidth={1.8}>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  )
}

export function IconGlobe() {
  return (
    <Svg>
      <circle cx="8" cy="8" r="5.4" />
      <path d="M2.6 8h10.8" />
      <path d="M8 2.6c1.7 1.6 2.6 3.4 2.6 5.4S9.7 11.8 8 13.4C6.3 11.8 5.4 10 5.4 8S6.3 4.2 8 2.6Z" />
    </Svg>
  )
}

export function IconChevron() {
  return (
    <Svg size={12}>
      <path d="M4 6.2 8 10l4-3.8" />
    </Svg>
  )
}

export function IconCheck() {
  return (
    <Svg size={14}>
      <path d="m3.4 8.2 2.8 2.8 6.4-6.6" />
    </Svg>
  )
}

export function IconClose() {
  return (
    <Svg>
      <path d="M4.2 4.2 11.8 11.8M11.8 4.2 4.2 11.8" />
    </Svg>
  )
}

export function IconTrash() {
  return (
    <Svg strokeWidth={1.6}>
      <path d="M3.2 4.4h9.6" />
      <path d="M6.2 4.4V3.3c0-.5.4-.9.9-.9h1.8c.5 0 .9.4.9.9v1.1" />
      <path d="M4.4 4.4l.6 8.1c0 .6.5 1.1 1.1 1.1h3.8c.6 0 1.1-.5 1.1-1.1l.6-8.1" />
      <path d="M6.6 6.6v4.6M9.4 6.6v4.6" />
    </Svg>
  )
}

export function IconPencil() {
  return (
    <Svg size={13}>
      <path d="M9.6 3.2 12.8 6.4 6.2 13H3v-3.2z" />
      <path d="M8.4 4.4 11.6 7.6" />
    </Svg>
  )
}

export function IconGithub() {
  return (
    <Svg size={13}>
      <path d="M6.1 12.4c-2.4.7-2.4-1.2-3.4-1.5" />
      <path d="M9.9 13.4v-1.7c0-.5.1-.8-.3-1.2 1.8-.2 3.6-.9 3.6-3.9a3 3 0 0 0-.8-2.1 2.8 2.8 0 0 0-.1-2.1s-.7-.2-2.2.8a7.5 7.5 0 0 0-4 0C4.6 2.2 3.9 2.4 3.9 2.4a2.8 2.8 0 0 0-.1 2.1 3 3 0 0 0-.8 2.1c0 3 1.8 3.7 3.6 3.9-.3.3-.4.7-.3 1.2v1.7" />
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
