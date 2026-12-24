# Markdan · مارکدان

**English** · A lightweight, free, web-based Markdown editor built for Persian, RTL, and mixed bidirectional text — without giving up a first-class English experience.

**فارسی** · ویرایشگر مارک‌داون سبک، رایگان و تحت وب با پشتیبانی درست از فارسی، راست‌به‌چپ و متن ترکیبی فارسی و انگلیسی.

## Why Markdan

Most Markdown editors scramble mixed Persian + English text, especially inside tables. Markdan treats direction as a document concern:

- **Auto / RTL / LTR** document direction, independent of the interface language
- Per-block `dir="auto"` and `unicode-bidi: plaintext`
- RTL tables with `dir="auto"` cells so mixed Persian and English stay readable
- Code fences and inline code stay LTR
- Persian ZWNJ (نیم‌فاصله) is preserved, with a toolbar button and `Ctrl+Shift+J`

## Features

- Split, editor-only, preview-only, and focus modes
- GFM tables, task lists, footnotes, callouts, and fenced code
- Multiple documents in `localStorage`, autosave, search, rename, duplicate, delete
- Heading outline, find & replace, import/export, print / PDF
- فارسی and English interface
- Six color themes and curated Persian fonts from `next-persian-fonts`
- Static Vite build, ready for GitHub Pages

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints.

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

The app is a static SPA. `vite.config.ts` uses `base: './'` (or `VITE_BASE_PATH`) so it works on a project site such as `https://<user>.github.io/<repo>/`.

1. Push this repository to GitHub.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes `dist/`.

You can also upload the `dist/` folder to any static host.

## فونت‌ها و جهت متن

قلم پیش‌فرض وزیرمتن است. قلم‌های استعداد، ساحل، شبنم، صمیم، پرستو، آی‌بی‌ام پلکس عربی و وزیر کد فقط وقتی انتخاب شوند بارگذاری می‌شوند تا صفحه اول سبک بماند.

جهت سند از زبان رابط جدا است: می‌توانید رابط انگلیسی داشته باشید و فارسی بنویسید، یا برعکس.

## License

Application code is provided for free use. Bundled Persian fonts keep their upstream licenses from `next-persian-fonts`.
