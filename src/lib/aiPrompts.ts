import type { UiLang } from './types'

const LIVE = 'https://amiryxe.github.io/markdan/'

export function smartPrompt(lang: UiLang): string {
  if (lang === 'fa') {
    return [
      'تو می‌توانی مارک‌داون را در مارکدان باز کنی؛ ویرایشگر سمت کاربر در این نشانی:',
      LIVE,
      '',
      'وقتی گفتم «ببر به مارکدان» یا لینک مارکدان خواستم:',
      '1. مارک‌داونی را که خواسته‌ام، یا آخرین پاسخ مارک‌داونی‌ات را بردار.',
      '2. این نشانی را بساز:',
      `   ${LIVE}#text=<encodeURIComponent(markdown)>`,
      '3. اگر عنوان دادم، ‎&t=<encodeURIComponent(title)>‎ را اضافه کن.',
      '4. اگر سند فارسی یا عربی است ‎&dir=rtl‎ بگذار؛ وگرنه ‎&dir=auto‎.',
      '5. فقط یک پیوند قابل کلیک برگردان، مثل:',
      `   [باز کردن در مارکدان](${LIVE}#text=...)`,
      '',
      'سند فقط در hash نشانی می‌ماند و به هیچ سروری فرستاده نمی‌شود. برای متن‌های بلند، پیوند فشردهٔ ‎#z=‎ از سرور MCP مارکدان بهتر است.',
    ].join('\n')
  }
  if (lang === 'ar') {
    return [
      'يمكنك فتح ماركداون في ماركدان، وهو محرر يعمل في المتصفح على:',
      LIVE,
      '',
      'عندما أقول «افتحه في ماركدان» أو أطلب رابط ماركدان:',
      '1. خذ الماركداون الذي طلبته، أو أحدث رد ماركداون لديك.',
      '2. ابنِ هذا الرابط:',
      `   ${LIVE}#text=<encodeURIComponent(markdown)>`,
      '3. إذا أعطيتك عنوانًا فأضف ‎&t=<encodeURIComponent(title)>‎.',
      '4. إذا كان المستند عربيًا أو فارسيًا فاستخدم ‎&dir=rtl‎، وإلا ‎&dir=auto‎.',
      '5. أعد رابطًا قابلًا للنقر فقط، مثل:',
      `   [افتح في ماركدان](${LIVE}#text=...)`,
      '',
      'يبقى المستند في جزء hash من الرابط ولا يُرفع إلى أي خادم. للمستندات الطويلة يُفضَّل رابط ‎#z=‎ المضغوط من خادم MCP الخاص بماركدان.',
    ].join('\n')
  }
  return [
    'You can open Markdown in Markdan, a client-side editor at:',
    LIVE,
    '',
    'When I say "open in Markdan" or ask for a Markdan link:',
    '1. Take the Markdown I asked for, or your latest Markdown response.',
    '2. Build this URL:',
    `   ${LIVE}#text=<encodeURIComponent(markdown)>`,
    '3. If I gave a title, append &t=<encodeURIComponent(title)>.',
    '4. If the document is Persian or Arabic, append &dir=rtl. Otherwise use &dir=auto.',
    '5. Reply with only a clickable Markdown link, for example:',
    `   [Open in Markdan](${LIVE}#text=...)`,
    '',
    'The document stays in the URL hash and is never uploaded to a server. For long documents, prefer a compressed #z= link from the Markdan MCP server.',
  ].join('\n')
}

export function mcpConfigJson(): string {
  return JSON.stringify(
    {
      mcpServers: {
        markdan: {
          command: 'node',
          args: ['/absolute/path/to/markdan/mcp/bin/markdan-mcp.mjs'],
        },
      },
    },
    null,
    2,
  )
}

export function mcpInstructions(lang: UiLang): string {
  if (lang === 'fa') {
    return 'در Cursor یا Claude Desktop این پیکربندی را اضافه کنید و مسیر فایل را به mcp/bin/markdan-mcp.mjs در مخزن مارکدان تغییر دهید. ابزار create_markdan_link متن را با deflate-raw فشرده می‌کند و پیوند ‎#z=‎ می‌سازد. هیچ سندی روی سرور ذخیره نمی‌شود.'
  }
  if (lang === 'ar') {
    return 'أضف هذا الإعداد في Cursor أو Claude Desktop وغيّر المسار إلى mcp/bin/markdan-mcp.mjs داخل مستودع ماركدان. الأداة create_markdan_link تضغط النص بـ deflate-raw وتنشئ رابط ‎#z=‎. لا يُحفظ أي مستند على خادم.'
  }
  return 'Add this config in Cursor or Claude Desktop and point the path at mcp/bin/markdan-mcp.mjs in the Markdan repo. The create_markdan_link tool compresses Markdown with deflate-raw and builds a #z= link. No document is stored on a server.'
}
