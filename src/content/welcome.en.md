# Welcome to Markdan

Markdan is a lightweight Markdown editor built for **right-to-left, Persian, and mixed bidirectional text**. Start writing immediately — your document autosaves in this browser.

This English paragraph stays left-to-right. You can still drop in a Persian phrase such as «سلام دنیا» without the surrounding punctuation jumping to the wrong side.

این بند فارسی است تا ببینید حالت خودکار، جهت هر پاراگراف را جداگانه تشخیص می‌دهد. واژه‌هایی مثل Markdown و عدد ۱۲۳ باید سر جای خود بمانند.

## Direction modes

- **Auto**: each block is detected on its own.
- **RTL** or **LTR**: the whole document uses one direction.
- Interface language is independent of document direction.

> A quotation can mix English and فارسی and still read cleanly.

> [!NOTE]
> Insert a Persian zero-width non-joiner (نیم‌فاصله) with the toolbar button or Ctrl+Shift+J.

## RTL table with mixed cells

| نام قابلیت | وضعیت | توضیح |
| :--- | :---: | ---: |
| جدول راست‌به‌چپ | Ready | ستون‌ها از راست شروع می‌شوند |
| سلول ترکیبی | Mixed | متن فارسی + English در یک خانه |
| کد داخل جدول | `dir="auto"` | کد همیشه چپ‌به‌راست می‌ماند |
| عدد و تاریخ | 2026-12-24 | نشانه‌ها جابه‌جا نمی‌شوند |

## Task list

- [x] Automatic direction and ZWNJ support
- [x] RTL tables with mixed Persian and English cells
- [ ] Create your own document from the sidebar

## Code

Inline code such as `const dir = "auto"` and the fence below stay LTR:

```js
function greet(name) {
  // Code fences ignore the surrounding paragraph direction
  return `Hello ${name}`
}
```

## Links

Read more on [CommonMark](https://commonmark.org/).

---

Switch the interface to فارسی whenever you like. Document direction stays a separate setting.
