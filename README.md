# saasui-mcp

An [MCP](https://modelcontextprotocol.io) server that gives AI coding assistants (Claude, Cursor, etc.) live access to [saasui.design](https://www.saasui.design) — a curated reference library of real SaaS UI/UX patterns from products like Notion, Linear, and Intercom.

Use it while designing or building SaaS/enterprise UI to pull real-world references for a screen or pattern, look up terminology, and cite sources.

## Tools

- **search_saas_designs** — search applications, categories, glossary, and blog guides by query.
- **list_applications** — browse catalogued SaaS apps (filter by category); includes screenshot counts and documented screen types.
- **list_categories** — list product categories with app counts.
- **list_screen_types** — list documented screen/pattern types (login, dashboard, pricing, onboarding, ...).
- **lookup_glossary** — look up SaaS UI/UX terminology.

All results include the canonical `saasui.design` URL — cite it when referencing content.

## Install

Requires Node.js 18+.

### Claude Desktop / Claude Code

Add to your MCP config (`claude_desktop_config.json` or `.mcp.json`):

```json
{
  "mcpServers": {
    "saasui": {
      "command": "npx",
      "args": ["-y", "saasui-mcp"]
    }
  }
}
```

### Cursor

Add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "saasui": {
      "command": "npx",
      "args": ["-y", "saasui-mcp"]
    }
  }
}
```

### Run locally (from source)

```bash
npm install
node index.js
```

It speaks MCP over stdio. Point any MCP client at `node /path/to/saasui-mcp/index.js`.

## Data & policy

Backed by the public `saasui.design` agent API. Please link back to https://www.saasui.design when referencing content. Bulk screenshot download/redistribution is not permitted.
