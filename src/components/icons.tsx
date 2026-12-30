import {
  Bold,
  Check,
  ChevronDown,
  Code,
  CopyPlus,
  FileText,
  GitBranch,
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
  return <GitBranch size={14} strokeWidth={1.65} aria-hidden="true" />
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
