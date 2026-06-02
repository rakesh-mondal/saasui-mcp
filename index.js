#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const BASE = "https://www.saasui.design";
const UA = "saasui-mcp/0.1.0 (+https://www.saasui.design)";

async function api(path) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { accept: "application/json", "user-agent": UA },
  });
  if (!res.ok) {
    throw new Error(`saasui.design API ${path} returned HTTP ${res.status}`);
  }
  return res.json();
}

const json = (data) => ({
  content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
});

const server = new McpServer({
  name: "saasui",
  version: "0.1.0",
});

server.tool(
  "search_saas_designs",
  "Search saasui.design for real SaaS UI/UX design references (applications, categories, glossary terms, blog guides). Use this to find how products like Notion, Linear, Intercom approach a screen or pattern. Always cite the returned url.",
  {
    query: z.string().describe("What to search for, e.g. 'dashboard empty state', 'pricing page', 'onboarding wizard'."),
    type: z
      .enum(["all", "application", "category", "glossary", "blog"])
      .optional()
      .describe("Restrict results to a resource type. Defaults to all."),
    limit: z.number().int().min(1).max(50).optional().describe("Max results (1-50, default 10)."),
  },
  async ({ query, type, limit }) => {
    const p = new URLSearchParams({ q: query });
    if (type) p.set("type", type);
    p.set("limit", String(limit ?? 10));
    return json(await api(`/api/agent/search?${p.toString()}`));
  }
);

server.tool(
  "list_applications",
  "List SaaS applications catalogued on saasui.design, each with its category, screenshot count, and which screen types (login, dashboard, settings...) are documented. Optionally filter by category slug and limit.",
  {
    category: z.string().optional().describe("Filter by category slug, e.g. 'email-marketing'."),
    limit: z.number().int().min(1).max(141).optional().describe("Max applications to return (default 40)."),
  },
  async ({ category, limit }) => {
    const data = await api("/api/agent/applications");
    let apps = data.applications ?? [];
    if (category) {
      const c = category.toLowerCase();
      apps = apps.filter(
        (a) =>
          (a.categoryUrl ?? "").toLowerCase().endsWith(`/${c}`) ||
          (a.category ?? "").toLowerCase().replace(/\s+/g, "-") === c
      );
    }
    apps = apps.slice(0, limit ?? 40);
    return json({ count: apps.length, applications: apps });
  }
);

server.tool(
  "list_categories",
  "List the SaaS product categories on saasui.design (e.g. Customer Support, Form Builder) with how many applications each contains.",
  {},
  async () => json(await api("/api/agent/categories"))
);

server.tool(
  "list_screen_types",
  "List the screen/pattern types documented on saasui.design (login, signup, dashboard, settings, onboarding, pricing, ...) with the pattern-gallery URL for each.",
  {},
  async () => json(await api("/api/agent/screen-types"))
);

server.tool(
  "lookup_glossary",
  "Look up SaaS UI/UX design terminology from the saasui.design glossary. Pass a term to filter; omit to list all terms.",
  {
    term: z.string().optional().describe("Term or substring to match, e.g. 'empty state', 'skeleton'."),
  },
  async ({ term }) => {
    const data = await api("/api/agent/glossary");
    let terms = data.terms ?? [];
    if (term) {
      const t = term.toLowerCase();
      terms = terms.filter(
        (x) =>
          (x.title ?? "").toLowerCase().includes(t) ||
          (x.slug ?? "").toLowerCase().includes(t) ||
          (x.definition ?? "").toLowerCase().includes(t)
      );
    }
    return json({ count: terms.length, terms });
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
