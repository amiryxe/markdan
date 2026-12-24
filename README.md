# Markdan · مارکدان · ماركدان

**English** · A free, lightweight, offline-first Markdown editor for Persian, Arabic, English, and mixed bidirectional text.

**فارسی** · ویرایشگر مارک‌داون رایگان، سبک و آفلاین برای فارسی، عربی، انگلیسی و متن دوجهته.

**Live app:** [https://amiryxe.github.io/markdan/](https://amiryxe.github.io/markdan/)  
**Source:** [https://github.com/amiryxe/markdan](https://github.com/amiryxe/markdan)  
**AI / agent index:** [llms.txt](https://amiryxe.github.io/markdan/llms.txt) · [llms-full.txt](https://amiryxe.github.io/markdan/llms-full.txt)

The name Markdan / مارکدان playfully echoes Persian **گلدان** (flowerpot / vase). The mark is a terracotta vase with a twin-leaf sprout and an **M** carved inside.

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
| Auto mode | Each block is detected on its own with `dir="auto"` and `unicode-bidi: plaintext`. |
| Mixed paragraphs | Punctuation, numbers, and Latin runs stay in a readable order. |
| RTL tables | A predominantly RTL table is laid out `dir="rtl"`, so columns start on the right. |
| Mixed table cells | Each cell uses `dir="auto"` and plaintext bidi, so Persian/Arabic + English stay intact. |
| Alignment | Logical `start` / `center` / `end` map to the correct physical edge from the table direction. |
| Code | Inline code and fenced blocks stay LTR and isolated from surrounding RTL text. |
| ZWNJ | Persian نیم‌فاصله (U+200C) is preserved. Insert it from the toolbar or `Ctrl+Shift+J`. |

You can keep an English interface and write Persian, or use an Arabic interface and keep a document in Auto direction.

## Features

- Split, editor-only, preview-only, and focus modes
- GFM tables, task lists, strikethrough, footnotes, and callouts
- Multiple documents in `localStorage`, autosave, search, rename, duplicate, delete
- Heading outline, find and replace, drag-and-drop import
- Export Markdown, export HTML, copy Markdown, copy HTML, print / PDF
- Client-side share links (`#z=` compressed, `#text=` / `#md=` plain) that never leave the browser hash
- Smart Prompt and a zero-dependency MCP server so an AI chat can answer “open in Markdan” / «ببر به مارکدان» / «افتحه في ماركدان» with a clickable link
- Trilingual UI: فارسی · العربية · English
- Six themes: Paper, Sepia, Sage, Midnight, Nordic, Rose dusk
- Curated Persian and Arabic fonts from [`next-persian-fonts`](https://www.npmjs.com/package/next-persian-fonts)
- Static Vite build for GitHub Pages and any static host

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

## فارسی — چرا مارکدان؟

بیشتر ویرایشگرهای مارک‌داون برای متن لاتین چپ‌به‌راست ساخته شده‌اند. وقتی فارسی یا عربی با انگلیسی مخلوط می‌شود، نقطه‌گذاری، عدد، پرانتز و به‌ویژه **جدول راست‌به‌چپ** به‌هم می‌ریزد. سلول ترکیبی فارسی/عربی + English اغلب ناخوانا می‌شود.

مارکدان جهت سند را از زبان رابط جدا می‌کند:

- رابط سه‌زبانه: فارسی، العربية، English
- جهت سند: خودکار، راست‌به‌چپ، چپ‌به‌راست
- جدول RTL با ستون‌هایی که از راست شروع می‌شوند و سلول‌های ترکیبی خوانا
- قلم پیش‌فرض وزیرمتن؛ قلم‌های دیگر فقط هنگام انتخاب بارگذاری می‌شوند
- ذخیره محلی در مرورگر، بدون حساب کاربری
- پیوند اشتراک در hash نشانی (`#z=` و `#text=`) بدون ارسال سند به سرور
- دستور هوشمند و سرور MCP تا با گفتن «ببر به مارکدان» پیوند قابل کلیک بگیرید

نشانی زنده: [https://amiryxe.github.io/markdan/](https://amiryxe.github.io/markdan/)

برای اجرای محلی `npm install` و سپس `npm run dev` را اجرا کنید. برای انتشار، منبع GitHub Pages را روی GitHub Actions بگذارید تا گردش‌کار `.github/workflows/deploy.yml` خروجی `dist/` را منتشر کند.

## License

Application code is provided for free use. Bundled Persian fonts keep their upstream licenses from `next-persian-fonts`.
