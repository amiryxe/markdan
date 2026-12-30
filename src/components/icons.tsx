import {
  Bold,
  Check,
  ChevronDown,
  Code,
  CopyPlus,
  FileText,
  Globe,
  Heading,
  Image,
  Italic,
  Link,
  List,
  ListChecks,
  ListOrdered,
  ListTree,
  PanelLeft,
  Pencil,
  Plus,
  Redo2,
  Search,
  Settings,
  SquareCode,
  Strikethrough,
  Table,
  TextQuote,
  Trash2,
  Undo2,
  X,
} from 'lucide-react'

export function IconSidebar() {
  return <PanelLeft size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconOutline() {
  return <ListTree size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconSettings() {
  return <Settings size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconGlobe() {
  return <Globe size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconChevron({ className }: { className?: string }) {
  return <ChevronDown size={14} strokeWidth={1.65} className={className} aria-hidden="true" />
}

export function IconCheck() {
  return <Check size={14} strokeWidth={1.65} aria-hidden="true" />
}

export function IconClose() {
  return <X size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconTrash() {
  return <Trash2 size={15} strokeWidth={1.65} aria-hidden="true" />
}

export function IconPencil() {
  return <Pencil size={14} strokeWidth={1.65} aria-hidden="true" />
}

export function IconGithub() {
  return (
    <svg
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

export function IconUndo() {
  return <Undo2 size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconRedo() {
  return <Redo2 size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconLink() {
  return <Link size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconImage() {
  return <Image size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconQuote() {
  return <TextQuote size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconList() {
  return <List size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconNumbered() {
  return <ListOrdered size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconTask() {
  return <ListChecks size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconTable() {
  return <Table size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconFind() {
  return <Search size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconFileMenu() {
  return <FileText size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconBold() {
  return <Bold size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconItalic() {
  return <Italic size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconStrike() {
  return <Strikethrough size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconHeading() {
  return <Heading size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconInlineCode() {
  return <Code size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconCodeBlock() {
  return <SquareCode size={16} strokeWidth={1.65} aria-hidden="true" />
}

export function IconDuplicate() {
  return <CopyPlus size={15} strokeWidth={1.65} aria-hidden="true" />
}

export function IconPlus() {
  return <Plus size={14} strokeWidth={1.65} aria-hidden="true" />
}
