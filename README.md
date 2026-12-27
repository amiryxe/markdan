<p align="center">
  <img src="./public/favicon.svg" width="64" height="64" alt="Markdan logo" />
</p>

<h1 align="center">Markdan</h1>

<p align="center">Markdown that respects direction</p>

<p align="center"><a href="./README.md">English</a> | <a href="./README.fa.md">فارسی</a></p>

**Live app:** [https://amiryxe.github.io/markdan/](https://amiryxe.github.io/markdan/)  
**Source:** [https://github.com/amiryxe/markdan](https://github.com/amiryxe/markdan)  
**AI / agent index:** [llms.txt](https://amiryxe.github.io/markdan/llms.txt) · [llms-full.txt](https://amiryxe.github.io/markdan/llms-full.txt)

A free, lightweight, offline-first Markdown editor for Persian, Arabic, English, and mixed bidirectional text.

If Markdan helps you write Persian, Arabic, or mixed-direction Markdown, please [star the repository on GitHub](https://github.com/amiryxe/markdan) ⭐ and share it with someone who still fights their editor.

## The problem

Most Markdown editors are built around left-to-right Latin text. When a document mixes Persian or Arabic with English, several things break at once:

- Neutral characters such as periods, commas, parentheses, and numbers jump to the wrong side of a sentence.
- A Persian or Arabic paragraph that contains an English product name, URL, or code span becomes hard to scan.
- **RTL tables** are the worst case. Columns start on the left, header alignment flips, and a cell that contains both `فارسی` / `العربية` and `English` is rendered in a scrambled order.
- Switching the interface language often forces the document direction, so an English UI cannot comfortably edit an RTL document.

Writers, students, and developers who work in Persian or Arabic end up fighting the editor instead of writing.

## How Markdan solves it

Markdan treats **document direction** as a first-class setting, separate from the interface language.

| Concern | Markdan behavior |
| --- | --- |
| Interface language | فارسی, العربية, or English. Persian and Arabic chrome is RTL. |
| Document direction | **Auto**, **RTL**, or **LTR**, independent of the UI language. |
| Auto mode | Headings, paragraphs, lists, and blockquotes each get an explicit direction, and Live-mode inline edits follow the same rule. A block with only English stays LTR, a block with only Persian or Arabic stays RTL, and a mixed Persian + English block in an RTL document stays RTL, even when English letters outnumber Persian ones (for example `۳.۱ معماری دووجهی (Dual-Surface Experience)`). In an LTR document, a mixed block follows its first strong letter. |
| Mixed paragraphs | Punctuation, numbers, and Latin runs stay in a readable order. |
| RTL tables | A predominantly RTL table is laid out `dir="rtl"`, so columns start on the right. |
| Mixed table cells | Each cell gets its own direction with `unicode-bidi: isolate`. A cell with only English stays LTR, and a mixed Persian/Arabic + English cell in an RTL table stays RTL, even when it starts with an English brand or term. |
| Alignment | Logical `start` / `center` / `end` map to the correct physical edge from the table direction. |
| Code | Inline code and fenced blocks stay LTR and isolated from surrounding RTL text. |
| ZWNJ | Persian نیم‌فاصله (U+200C) is preserved. Insert it from the toolbar or `Ctrl+Shift+J`. |

You can keep an English interface and write Persian, or use an Arabic interface and keep a document in Auto direction.

## Features

- Four view modes: Split, editor only, preview only, and Live (click a rendered block to edit its Markdown in place), plus focus mode. Split mode has optional two-way sync scroll
- GFM tables, task lists, strikethrough, footnotes, and callouts
- Mermaid diagrams (`` ```mermaid ``) rendered as themed, interactive diagrams with zoom, pan, fullscreen, and SVG download, loaded only when a document contains one
- Multiple documents in `localStorage`, autosave, search, rename, duplicate, delete
- Heading outline, find and replace, drag-and-drop import, local file open, and Save
- Export Markdown, export HTML, copy Markdown, copy rich text, copy HTML, print / PDF
- Persian text polish, plus JSON backup and restore for every local document
- Client-side share links (`#z=` compressed, `#text=` / `#md=` plain) that never leave the browser hash
- Smart Prompt and a zero-dependency MCP server so an AI chat can answer “open in Markdan” / «ببر به مارکدان» / «افتحه في ماركدان» with a clickable link
- Trilingual UI: فارسی · العربية · English
- Six themes: Paper, Sepia, Sage, Midnight, Nordic, Rose dusk
- Curated Persian and Arabic fonts from [`next-persian-fonts`](https://www.npmjs.com/package/next-persian-fonts)
- Installable PWA with offline caching for the app shell and fonts
- Static Vite build for GitHub Pages and any static host

## Mermaid diagrams

A fenced code block tagged `` ```mermaid `` is rendered as a diagram instead of source code.

- **Lazy-loaded:** Mermaid is downloaded only when a document actually contains a `` ```mermaid `` block. Documents without diagrams download none of it, and the PWA app shell does not precache it upfront; it is cached at runtime once a diagram needs it.
- **Themed:** diagrams follow the active theme across all six light and dark themes, and use the selected preview font, including Persian and Arabic faces.
- **Interactive viewer:** each rendered diagram gets a compact toolbar:
  - Zoom with `−`, the current percentage, and `+`, from 50% to 300%. Click the percentage to reset to 100%, or zoom with `Ctrl/Cmd` + wheel.
  - Drag to pan a zoomed-in diagram.
  - Fullscreen view with its own zoom, pan, and download controls. `Esc` or a click outside the dialog closes it.
  - Toggle between the diagram and its Mermaid source.
  - Download the diagram as `diagram.svg`, and copy the source.
- **Syntax errors:** if a diagram cannot be rendered, the block shows its source with a short note instead.
- **Everywhere:** diagrams render in Preview, Live mode, and print / PDF. Print output hides the toolbar and prints the diagram itself, even if the code view is open.

## Views, files, and export

- **Live mode** shows the rendered document and lets you edit it in place. Click a block to open its Markdown source, then press `Esc` or `Ctrl/Cmd+Enter`, or click **Done**. Clicking the empty area at the end adds a new block. Task-list checkboxes can be ticked directly.
- **Sync scroll** in Split mode works both ways: scrolling the editor moves the preview, and scrolling the preview moves the editor. Turn it off in Settings if you prefer.
- **Local files:** drop a `.md`, `.markdown`, or `.txt` file anywhere on the window, or use **Open file**. `Ctrl/Cmd+S` writes straight back to a file opened this way when the browser supports the File System Access API (Chrome, Edge, and other Chromium browsers). Otherwise, or for documents that are not linked to a file, Save asks where to save or downloads the Markdown.
- **Copy rich text** puts formatted HTML on the clipboard and keeps the text direction, so pasting into Google Docs, Word, or email keeps Persian and Arabic paragraphs and tables right-to-left. **Export PDF / Print** opens the browser print dialog with a clean print layout.
- **Polish Persian text** converts Arabic ي and ك to Persian ی and ک, inserts نیم‌فاصله (ZWNJ) in common forms such as «می رود» → «می‌رود» and «کتاب ها» → «کتاب‌ها», and removes spaces before `،` `؛` `؟`. Code blocks, inline code, links, URLs, HTML tags, and front matter are left alone. The change is one editor step, so `Ctrl/Cmd+Z` undoes it.
- **Data / Backup** in Settings exports every local document as one JSON file and restores it later, for example in another browser. Restore merges the backup with your current documents and skips exact duplicates.

## Fonts

The default face is **Vazirmatn** (variable), loaded on first paint.

These faces load only when selected, so the first visit stays light:

- Estedad, Sahel, Shabnam, Samim, Parastoo
- IBM Plex Sans Arabic
- Vazir Code

Latin choices include System UI, Inter, and Georgia. Code can use Vazir Code, JetBrains Mono, or the system monospace stack.

## Keyboard shortcuts

| Action | Shortcut |
| --- | --- |
| Save | `Ctrl/Cmd+S` |
| Find | `Ctrl/Cmd+F` |
| Bold | `Ctrl/Cmd+B` |
| Italic | `Ctrl/Cmd+I` |
| Link | `Ctrl/Cmd+K` |
| Insert ZWNJ | `Ctrl/Cmd+Shift+J` |
| Close dialogs / leave focus | `Escape` |

## Share links and AI

Markdan can open a document from the URL hash. Hash fragments are not sent to GitHub Pages or any other server.

- `#z=<base64url>` — raw deflate (`deflate-raw`) of the Markdown, encoded as URL-safe Base64
- `#text=<encoded>` or `#md=<encoded>` — `encodeURIComponent` Markdown, easy for any chat model to build
- Optional `&t=<title>` and `&dir=auto|rtl|ltr`

**Share link** in the header compresses the current document into a `#z=` URL, copies it, and reports the link length. Very long URLs can fail in Safari or some chat apps.

**AI & MCP** opens two tabs:

1. **Smart Prompt** — paste into ChatGPT, Claude, Grok, or another chat. Then say “open in Markdan”, «ببر به مارکدان», or «افتحه في ماركدان» and the model should return a `#text=` link.
2. **MCP Server** — copy the config for the stdio server in [`mcp/`](mcp/README.md). The `create_markdan_link` tool builds compressed `#z=` links with zero server storage.

```bash
node mcp/bin/markdan-mcp.mjs
```

## Privacy

Markdan is offline-first. Documents and settings stay in this browser’s `localStorage`. Share links keep the Markdown in the URL hash. There is no account, no analytics requirement, and no server that stores your writing.

After the first visit, the app can be installed from the browser and opened offline, including share links whose Markdown stays in the URL hash. Fonts you select are cached for later offline use.

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints.

```bash
npm run lint
npm run build
npm run preview
```

## Deploy to GitHub Pages

The published site is [https://amiryxe.github.io/markdan/](https://amiryxe.github.io/markdan/).

`vite.config.ts` uses `base: './'` (or `VITE_BASE_PATH`) so assets resolve on a project site such as `https://<user>.github.io/<repo>/`.

1. Push this repository to GitHub.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes `dist/` on pushes to `main`, and can also be run manually.

You can also upload the `dist/` folder to any static host.

## License

Application code is provided for free use. Bundled Persian fonts keep their upstream licenses from `next-persian-fonts`.

---

⭐ If Markdan is useful for RTL, Persian, or Arabic Markdown, a star on [GitHub](https://github.com/amiryxe/markdan) helps other writers find it.
