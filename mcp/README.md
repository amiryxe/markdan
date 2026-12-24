# Markdan MCP server

A tiny stdio [Model Context Protocol](https://modelcontextprotocol.io/) server that turns Markdown into a Markdan share link. It uses only Node.js built-ins: `node:zlib` and stdio JSON-RPC. There is no install step and no document storage.

Live app: [https://amiryxe.github.io/markdan/](https://amiryxe.github.io/markdan/)

## Run

From the Markdan repository:

```bash
node mcp/bin/markdan-mcp.mjs
```

Or:

```bash
npx --yes --prefix ./mcp markdan-mcp
```

The process speaks MCP over stdin/stdout. Do not print logs to stdout.

## Cursor / Claude Desktop

Add this to your MCP config and replace the path with the absolute path to `mcp/bin/markdan-mcp.mjs`:

```json
{
  "mcpServers": {
    "markdan": {
      "command": "node",
      "args": ["/absolute/path/to/markdan/mcp/bin/markdan-mcp.mjs"]
    }
  }
}
```

- Cursor: `.cursor/mcp.json` in the project, or Cursor Settings → MCP
- Claude Desktop: `claude_desktop_config.json`

## Tools and prompts

### `create_markdan_link`

Inputs:

- `markdown` (required)
- `title` (optional)
- `dir`: `auto` | `rtl` | `ltr` (optional)
- `baseUrl` (optional, default `https://amiryxe.github.io/markdan/`)

The tool compresses `markdown` with `zlib.deflateRawSync`, encodes it as URL-safe Base64, and returns a `#z=` link plus optional `&t=` and `&dir=`. The result also reports original bytes, compressed bytes, URL length, and Safari/Chrome length checks.

### `open_in_markdan`

A prompt that tells the assistant to send the latest response or requested Markdown to `create_markdan_link` and return the clickable link.

## Privacy

The Markdown is packed into the URL hash. Browsers do not send hash fragments to GitHub Pages or any other server. Opening the link creates a local document in Markdan.
