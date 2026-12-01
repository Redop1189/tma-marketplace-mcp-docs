// Builds the TMA Marketplace MCP docs site as plain HTML (for GitHub Pages).
//
//   node tools/build.mjs
//
// Every page's content lives in this file; the shared layout (header, docs tabs, sidebar,
// breadcrumbs, previous/next, search index) is applied to all of them. The output is committed:
// GitHub Pages serves the .html files as they are, no build step on GitHub's side.
// All links are relative, so the site works at https://<user>.github.io/<repo>/ or a custom domain.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---- facts used across pages (edit here) ----
const MCP_URL = "https://tma-marketplace-mcp.prathamesh-p.workers.dev/mcp";
const HOME_URL = "https://tma-marketplace-mcp.prathamesh-p.workers.dev/";
const LOGO = "https://tma-live.s3.amazonaws.com/uploads/1795596206680-the_media_ant_logo.jpg";
const ICON_PNG = "https://tma-live.s3.ap-south-1.amazonaws.com/uploads/1795688979493-The%20Media%20Ant%20-%20Logo.png";
const NAME = "The Media Ant";
const DESCRIPTION =
  "Search The Media Ant's ad marketplace, get exact ad rates and create campaigns and downloadable media plans with your TMA account.";
const VERSION = "0.7.1";
const UPDATED = "1 Dec 2026";
const SITE = "https://www.themediaant.com";
const SUPPORT_EMAIL = "prathamesh.p@themediaant.com";

// ---- tiny HTML helpers ----
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const svg = (body, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const I = {
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>', 16),
  check: svg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12l2.5 2.5 4.5-5"/>', 16),
  warn: svg('<path d="M12 3l9.5 16.5h-19z"/><path d="M12 10v4M12 17h.01"/>', 16),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', 16),
  moon: svg('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>', 17),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>', 18),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 16),
  plug: svg('<path d="M9 7V3M15 7V3M6 7h12v4a6 6 0 0 1-12 0V7zM12 17v4"/>'),
  key: svg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>'),
  chart: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  doc: svg('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),
  users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M19 14.5c1.3.8 2.2 2.6 2.5 5.5"/>'),
  shield: svg('<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  search2: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>'),
  bolt: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
};
const callout = (kind, html) => `<div class="callout ${kind}">${kind === "info" ? I.info : kind === "warn" ? I.warn : I.warn}<p>${html}</p></div>`;
const tip = (html) => `<div class="callout info">${I.check}<p>${html}</p></div>`;
const cards = (items) =>
  `<div class="cards">${items
    .map(
      (c, i) =>
        `<${c.href ? `a href="${c.href}"` : "div"} class="card">${c.num ? `<span class="num">${String(i + 1).padStart(2, "0")}</span>` : ""}${c.icon ? `<span class="ico">${c.icon}</span>` : ""}${c.eyebrow ? `<span class="eyebrow">${c.eyebrow}</span>` : ""}<h3>${c.title}</h3><p>${c.text}</p>${c.go ? `<span class="card-go">${c.go} →</span>` : ""}</${c.href ? "a" : "div"}>`,
    )
    .join("")}</div>`;
const table = (head, rows) =>
  `<div class="table-wrap"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;
let codeN = 0;
const code = (label, text) => {
  const id = `code-${++codeN}`;
  return `<div class="code"><div class="code-head"><span>${esc(label)}</span><button class="copy-btn" data-copy-target="#${id}">Copy</button></div><pre id="${id}">${esc(text)}</pre></div>`;
};
const steps = (items) => `<ol class="steps">${items.map((s) => `<li>${s}</li>`).join("")}</ol>`;
const prompts = (items) =>
  `<div class="prompts">${items.map((p) => `<div class="prompt"><span>“${esc(p)}”</span><button class="copy-btn" data-copy="${esc(p)}" aria-label="Copy prompt">Copy</button></div>`).join("")}</div>`;
const field = (k, v, { mono = false, copy = true, img = "" } = {}) =>
  `<div class="field"><span class="k">${k}</span><span class="v${mono ? " mono" : ""}">${img ? `<img src="${img}" alt="">` : esc(v)}</span>${copy ? `<button class="copy-btn" data-copy="${esc(v)}">Copy</button>` : "<span></span>"}</div>`;

// ---- pages ----
// section: which docs tab; group: sidebar group; nav order = array order within a section.
const pages = [];
const page = (p) => pages.push(p);

// ================= DOCS: HOME =================
page({
  path: "docs/index.html",
  section: "home",
  title: "TMA Marketplace MCP",
  crumb: "TMA Marketplace MCP",
  desc: "Plan, price and book advertising on The Media Ant from your AI assistant.",
  keywords: "overview home",
  body: () => `
<p>The Media Ant Marketplace MCP connects AI assistants like <strong>Claude</strong> and <strong>ChatGPT</strong> to The Media Ant's advertising marketplace. Ask in plain language: the assistant searches media across TV, digital, OTT, radio, print, outdoor and more, gets exact rates for your choices, and builds downloadable media plans in your own The Media Ant account.</p>
${tip(`<strong>Nothing to install.</strong> Add one URL as a custom connector, sign in with your The Media Ant email and a one-time code, and start asking.`)}
${cards([
  { eyebrow: "Brand · Direct · Student", title: "Plan for your brand", text: "Find media, get exact rates and download a media plan, exactly like the bag and plan flow on themediaant.com.", href: "start/account-types.html#brand", go: "Brand flow" },
  { eyebrow: "Agency", title: "Run client campaigns", text: "Add media options to the right client campaign, or create a new one with a short brief. Plans come as PowerPoint.", href: "start/account-types.html#agency", go: "Agency flow" },
  { eyebrow: "The Media Ant team", title: "Work any campaign", text: "Search every customer's campaign by name, status, brand or AM, add media and hand off to admin-react.", href: "start/account-types.html#internal", go: "Team flow" },
])}
<h2>What you can do</h2>
${cards([
  { icon: I.search2, title: "Discover", text: "Search the marketplace and open any media or ad option: audience, reach, rates, specs, SOPs and attachment links.", href: "reference/tools.html#discover", go: "3 tools" },
  { icon: I.chart, title: "Price", text: "Exact rates for a specific combination of choices, or several customizations side by side, with minimum quantity, GST and final billing.", href: "guides/rates.html", go: "1 tool" },
  { icon: I.doc, title: "Plan & campaign", text: "Downloadable media plans, adding to campaigns and creating campaigns, following your account type's flow.", href: "guides/plans.html", go: "5 tools" },
  { icon: I.edit, title: "Edit", text: "Rename a campaign, or remove ad options after you approve an exact preview.", href: "guides/edit.html", go: "2 tools" },
])}
<h2>Explore the docs</h2>
${cards([
  { title: "Start", text: "What it is, connect your AI app, sign in, and how your account type changes what you can do.", href: "start/index.html", go: "Open" },
  { title: "Guides", text: "Example prompts and step-by-step flows for quotes, plans, campaigns and edits.", href: "guides/index.html", go: "Open" },
  { title: "Reference", text: "Every tool, every input, and what each one can change in your account. Plus messages and errors.", href: "reference/index.html", go: "Open" },
  { title: "Operate", text: "Privacy and data, limits, safety rules, changelog and support.", href: "operate/index.html", go: "Open" },
])}
<h2>Built on the standard</h2>
<p>The connector speaks the <a href="https://modelcontextprotocol.io" target="_blank" rel="noopener">Model Context Protocol</a> over Streamable HTTP, so it works in any MCP-compatible app. Sign-in is OAuth 2.1 with PKCE; your The Media Ant session never reaches the AI app.</p>`,
});

// ================= START =================
page({
  path: "docs/start/index.html", section: "start", group: "", title: "Start", crumb: "Start",
  desc: "Pick your path: Brand or Direct, Agency, or The Media Ant team.",
  keywords: "start begin path",
  body: () => `
<p>Everyone connects the same way. What changes is what you can do once you're signed in, and that follows your The Media Ant account type, just like on themediaant.com.</p>
${cards([
  { eyebrow: "Step 1", title: "Connect your AI app", text: "Claude, ChatGPT, Claude Code or any MCP app. One URL, about two minutes.", href: "connect.html", go: "Connect" },
  { eyebrow: "Step 2", title: "Sign in", text: "Your The Media Ant email and a 4-digit code. The code never goes through the chat.", href: "sign-in.html", go: "Sign in" },
  { eyebrow: "Step 3", title: "Know your account type", text: "Brand/Direct, Agency or The Media Ant team: each gets the tools that fit.", href: "account-types.html", go: "Account types" },
])}
<h2>Not sure where to begin?</h2>
<ul>
  <li>New to MCP? Read <a href="what-is.html">What is TMA Marketplace MCP?</a></li>
  <li>Just want to try it? Go to <a href="connect.html">Connect your AI app</a>, then ask one of the <a href="../guides/prompts.html">example prompts</a>.</li>
  <li>Planning for clients? Read the <a href="account-types.html#agency">Agency</a> section first.</li>
</ul>`,
});

page({
  path: "docs/start/what-is.html", section: "start", group: "", title: "What is TMA Marketplace MCP?", crumb: "What is it",
  desc: "A connector that lets AI assistants use The Media Ant's marketplace on your behalf.",
  keywords: "mcp primer what is model context protocol",
  body: () => `
<p><strong>MCP (Model Context Protocol)</strong> is an open standard that lets AI assistants use outside tools safely. A <em>connector</em> (or MCP server) offers a set of tools; the assistant decides when to use them while you chat.</p>
<p><strong>TMA Marketplace MCP</strong> is The Media Ant's connector. It gives your assistant tools to search media, read ad option details, get exact rates, make media plans and work with campaigns, using your own The Media Ant account.</p>
<h2>How a request flows</h2>
${steps([
  "You ask: <em>“Exact price for 1 lakh Zepto pamphlets, A3, 90 gsm?”</em>",
  "Your AI app picks the right tool (here, <code>tma_get_rate_quote</code>) and calls the connector with your choices.",
  "The connector checks your sign-in and calls The Media Ant on your behalf, the same way themediaant.com does.",
  "It returns a clean answer: only what the website shows customers. The assistant explains it in plain words.",
])}
<h2>What makes it different</h2>
${cards([
  { icon: I.shield, title: "Your account, your rules", text: "Everything runs as you. Quotes use your rates, plans land in your campaigns, and you can disconnect any time." },
  { icon: I.users, title: "Fits your account type", text: "Brands, agencies and The Media Ant team each see the flow they know from the website." },
  { icon: I.check, title: "Same maths as the site", text: "Pricing uses the website's own logic and rounding, so a quote here matches your bag." },
  { icon: I.key, title: "Approval for risky changes", text: "Removing items from a campaign needs your explicit yes on an exact preview." },
])}
<h2>Answer quality depends on your AI model</h2>
<p>TMA Marketplace MCP is the <strong>access layer</strong> to The Media Ant: it supplies accurate marketplace data, exact prices and actions in your account. <strong>Understanding your request, choosing tools, building the plan and explaining it is done by your AI model.</strong> A more capable model gives better results, so use the most capable model your app offers for planning work.</p>
<h2>Who sees what</h2>
<ul>
  <li><strong>Your AI app</strong> (Anthropic, OpenAI, …) receives your messages and the tool results, as with any chat, under its own privacy policy.</li>
  <li><strong>The connector</strong> keeps your The Media Ant session encrypted and never sends it to the AI app.</li>
  <li><strong>The Media Ant</strong> sees the same activity as if you used the website: bag, campaigns, plans. See <a href="../operate/privacy.html">Privacy &amp; data</a>.</li>
</ul>`,
});

page({
  path: "docs/start/connect.html", section: "start", group: "", title: "Connect your AI app", crumb: "Connect",
  desc: "Add the connector to Claude, ChatGPT, Claude Code or any MCP app.",
  keywords: "connect install claude chatgpt claude code connector url custom",
  body: () => `
<p>Copy these details into your AI app's "custom connector" screen. You only do this once per app.</p>
<h2>Connector details</h2>
<div class="fields">
  ${field("Icon", ICON_PNG, { img: ICON_PNG, copy: false })}
  ${field("Name", NAME)}
  ${field("Description", DESCRIPTION)}
  ${field("Server URL", MCP_URL, { mono: true })}
  ${field("Authentication", "OAuth", { copy: false })}
</div>
<p>Need the icon file? <a href="${ICON_PNG}" target="_blank" rel="noopener">Open the logo (500×500 PNG)</a> and save it, or download it from the <a href="${HOME_URL}" target="_blank" rel="noopener">connector's home page</a>.</p>

<h2 id="claude">Claude (claude.ai, desktop and mobile)</h2>
${steps([
  "Open <strong>Settings → Connectors → Add custom connector</strong>.",
  `Name: <code>${NAME}</code>. URL: <code>${MCP_URL}</code>. Click <strong>Continue</strong>.`,
  "Keep <strong>Sign in now</strong> and <strong>Use Claude's published identity</strong>. Click <strong>Add</strong>, then <strong>Connect</strong>.",
  "Sign in on The Media Ant page that opens (email, then the 4-digit code). You're sent back to Claude.",
  "In a chat, turn the connector on from the tools menu under the message box.",
])}
${tip("Connectors added on claude.ai also appear in the Claude mobile apps. On Team and Enterprise plans an owner may need to add it for the organisation first.")}

<h2 id="chatgpt">ChatGPT</h2>
${steps([
  "Open <strong>Add custom MCP server</strong> (in the apps/plugins area of settings).",
  "Add the <strong>icon</strong>, <strong>Name</strong>, <strong>Description</strong> and <strong>Server URL</strong> from above.",
  "Authentication: <strong>OAuth</strong>. Leave the discovered OAuth settings as they are.",
  "Tick <strong>I understand and want to continue</strong>, then <strong>Create as a plugin</strong>, and sign in.",
])}

<h2 id="claude-code">Claude Code</h2>
${code("Terminal", `claude mcp add --transport http tma-marketplace ${MCP_URL}`)}
<p>Then type <code>/mcp</code> in Claude Code, pick <code>tma-marketplace</code> and choose <strong>Authenticate</strong>. Your browser opens the sign-in page.</p>

<h2 id="other">Any other MCP app</h2>
<p>Use the Server URL with <strong>Streamable HTTP</strong> transport and <strong>OAuth</strong> sign-in. The connector publishes standard OAuth discovery, supports automatic client registration (DCR) and Client ID Metadata Documents (CIMD), and PKCE (S256).</p>

<h2>Check it works</h2>
${prompts(["Who am I signed in as on The Media Ant?", "Find OTT platforms I can run video ads on."])}
<p>The first uses <code>tma_my_account</code> and shows your account type; the second uses <code>tma_search_media</code>.</p>`,
});

page({
  path: "docs/start/sign-in.html", section: "start", group: "", title: "Sign in", crumb: "Sign in",
  desc: "How signing in works, what the consent screen shows, and when to reconnect.",
  keywords: "sign in login oauth otp code consent reconnect disconnect session",
  body: () => `
<p>The connector uses OAuth, the same standard as "Sign in with Google". You sign in on The Media Ant's page, not in the chat.</p>
<h2>The sign-in screens</h2>
${steps([
  "<strong>Consent.</strong> The page names the app asking (e.g. Claude or ChatGPT), shows where access will be sent (e.g. claude.ai), and lists what it will be able to do.",
  "<strong>Email.</strong> Enter your The Media Ant email and click <strong>Allow &amp; send code</strong> (or <strong>Cancel</strong>).",
  "<strong>Code.</strong> Type the 4-digit code sent to your phone and/or email, then <strong>Verify &amp; connect</strong>. You're sent back to your AI app.",
])}
${callout("info", "<strong>Never paste the code into a chat.</strong> It's only ever typed on The Media Ant's sign-in page.")}
<h2>What the consent screen tells you</h2>
${table(["Row", "Meaning"], [
  ["App", "The name of the AI app asking to connect."],
  ["Published by", "Shown with a tick when the app's identity is verified by its own domain (for example claude.ai)."],
  ["Access sent to", "Where the sign-in result goes. If it says the app registered itself, or access goes to an app on your computer, only continue if you just started connecting."],
])}
<h2>How long you stay connected</h2>
<ul>
  <li>Your AI app's access refreshes automatically every hour; you sign in again after about <strong>30 days</strong>.</li>
  <li>If The Media Ant ends your session sooner, tools reply: <em>“Your TMA session expired. Disconnect and reconnect the connector.”</em></li>
  <li>If your <strong>account type changes</strong> (say, Brand to Agency), tools say so and ask you to reconnect, before changing anything.</li>
</ul>
<h2>Disconnecting</h2>
<p>Remove or disconnect <strong>${NAME}</strong> in your AI app's connector settings. That's all; there's no separate sign-out tool.</p>
<h2>Limits during the pilot</h2>
<ul>
  <li>Code requests are limited per email and per network to stop abuse. If you see "Too many codes requested", wait a few minutes.</li>
  <li>Five wrong codes end the attempt; start again from your AI app.</li>
</ul>`,
});

page({
  path: "docs/start/account-types.html", section: "start", group: "", title: "Account types", crumb: "Account types",
  desc: "Brand or Direct, Student, Agency and The Media Ant team: what each can do.",
  keywords: "account types brand direct student agency internal team tools",
  body: () => `
<p>When you sign in, the connector reads your The Media Ant account type and offers the tools that fit, mirroring the website. Your AI app simply won't see tools your account can't use.</p>
${table(["Account type", "How it's recognised", "Plans & campaigns"], [
  ["<strong>Brand</strong> (also called <strong>Direct</strong>), <strong>Student</strong>", "Your profile's type", "Bag → Download Plan: reuses your latest New/Planning campaign, or creates one"],
  ["<strong>Agency</strong>", "Your profile's type", "Pick one of your campaigns, or create a new one with a brief"],
  ["<strong>The Media Ant team</strong>", "A @themediaant.com email with a team role", "Add to any customer's campaign, then continue in admin-react"],
])}
<h2 id="tools">Tools by account type</h2>
${table(["Tool", "Brand / Direct / Student", "Agency", "The Media Ant team"], [
  ["<code>tma_search_media</code>, <code>tma_get_media</code>, <code>tma_get_media_option</code>", "✅", "✅", "✅"],
  ["<code>tma_get_rate_quote</code>: exact rates, or several customizations compared", "✅", "✅", "✅ (their own bag)"],
  ["<code>tma_download_plan</code>: automatic reuse/create, as on the website", "✅", "—", "—"],
  ["<code>tma_get_campaign_plan</code>: fresh plan link for an existing campaign", "✅ usually PDF", "✅ usually PowerPoint", "✅ usually PowerPoint"],
  ["<code>tma_my_account</code>: who I'm signed in as, my account type, what I can do", "✅", "✅", "✅"],
  ["<code>tma_list_campaigns</code>", "✅ their own, marked “can remove items” / not", "✅ their own, marked “can add” / “can't add”", "✅ anyone's, with filters"],
  ["<code>tma_add_to_campaign</code>", "—", "✅", "✅ (staged in the media space)"],
  ["<code>tma_create_campaign</code>", "—", "✅", "❌ (not allowed, as on the website)"],
  ["<code>tma_rename_campaign</code>", "✅ their own", "✅ their own", "✅ any campaign"],
  ["<code>tma_remove_from_campaign</code> (with approval)", "✅ their own, while New or Planning", "✅ their own, while New or Planning", "✅ any campaign, any status"],
])}
<p>The Media Ant decides the plan file type per campaign; “usually” reflects what each account type normally gets. See the <a href="../reference/tools.html">Tools reference</a> for every tool's inputs and outputs.</p>
<h2 id="brand">Brand, Direct and Student</h2>
<p>The website's bag and plan flow, done for you.</p>
<ul>
  <li><code>tma_download_plan</code> makes a downloadable media plan. If your latest campaign is New or Planning, it's reused (its earlier items are recorded, then replaced); otherwise a new campaign is created, as on the website.</li>
  <li><code>tma_list_campaigns</code> lists your campaigns and whether items can still be removed.</li>
  <li><code>tma_rename_campaign</code> and <code>tma_remove_from_campaign</code> edit your own campaigns.</li>
</ul>
<h2 id="agency">Agency</h2>
<p>The website's "Add to your media space" flow for client work.</p>
<ul>
  <li><code>tma_list_campaigns</code> shows your campaigns and which can still take items (not Ended, Completed, Expired, Cancelled or already paid for a plan).</li>
  <li><code>tma_add_to_campaign</code> adds media options to one of them; <code>tma_create_campaign</code> creates a new one with your budget, locations (1–5) and requirement.</li>
  <li>Plans usually come as <strong>PowerPoint</strong>.</li>
</ul>
${callout("warn", "When creating a campaign, The Media Ant can sometimes add the items to your latest New campaign instead. The answer says clearly when that happens, and your brief isn't applied in that case.")}
<h2 id="internal">The Media Ant team</h2>
<p>The internal "Add to your media space" flow.</p>
<ul>
  <li><code>tma_list_campaigns</code> searches <strong>any customer's</strong> campaigns by name, status, brand or AM agent (default: your own).</li>
  <li><code>tma_add_to_campaign</code> adds media options; they're staged in the campaign's <strong>media space</strong> for review in admin-react. The answer includes the admin-react link and a hand-off summary.</li>
  <li>If the campaign isn't assigned to you, the answer says so: <em>“assigned to {AM name} ({email})”</em>.</li>
  <li>Team members can't create campaigns here, as on the website.</li>
</ul>
<h2>Everyone</h2>
<p>Search, media and option details, exact quotes, fresh plan links, <code>tma_my_account</code>, renaming and removing (with approval).</p>`,
});

// ================= GUIDES =================
page({
  path: "docs/guides/index.html", section: "guides", group: "", title: "Guides", crumb: "Guides",
  desc: "Step-by-step flows and example prompts.",
  keywords: "guides recipes how to",
  body: () => `
<p>Short, practical guides. Each shows what to ask, what happens behind the scenes, and what changes in your account.</p>
${cards([
  { title: "Example prompts", text: "Copy-paste prompts to try for each account type.", href: "prompts.html", go: "Open" },
  { title: "Exact rates", text: "How quotes work, comparing customizations, and why your bag is briefly used.", href: "rates.html", go: "Open" },
  { title: "Media plans", text: "The Brand/Direct plan flow: reuse or create, and what happens to your bag.", href: "plans.html", go: "Open" },
  { title: "Campaigns for agencies & team", text: "Pick, add, create, and the hand-off to admin-react.", href: "campaigns.html", go: "Open" },
  { title: "Rename & remove", text: "Editing a campaign, with approval for removals.", href: "edit.html", go: "Open" },
])}`,
});

page({
  path: "docs/guides/prompts.html", section: "guides", group: "", title: "Example prompts", crumb: "Example prompts",
  desc: "Things to ask, by account type.",
  keywords: "examples prompts ask try",
  body: () => `
<p>Click <strong>Copy</strong> next to any prompt and paste it into your AI app. Change the media, quantities or names to fit your work.</p>
${callout("info", "Which prompts work depends on your account type: the connector only offers the tools that fit your account. Not sure which you are? Ask <em>Who am I signed in as on The Media Ant?</em>")}
<h2 id="everyone">Everyone</h2>
<h3>Discover and compare</h3>
${prompts([
  "Who am I signed in as on The Media Ant, and what can I do?",
  "Find OTT platforms I can run video ads on and compare their minimum billing.",
  "What ad options does JioHotstar have, and what does a 10-second mid-roll depend on?",
  "Show radio stations in Delhi and the jingle rates on Red FM.",
  "Get the creative specs for the JioHotstar roadblock, with links to the spec files.",
])}
<h3>Exact prices</h3>
${prompts([
  "Exact price for Zepto India pamphlets: A3, printing and distribution, 90 gsm, single side. What's the minimum quantity and final billing?",
  "Quote 3 months of Electricity Bill branding at the minimum quantity.",
])}
<h3>Compare customizations</h3>
${prompts([
  "Compare Zepto India pamphlet rates for A5, A4 and A3, distribution only, at the minimum quantity.",
  "Show the rates for every size of Zepto pamphlets with printing and distribution.",
  "Compare 1,00,000 A5 pamphlets with 75,000 A4 pamphlets on Zepto India.",
])}
<h2 id="brand">Brand, Direct and Student</h2>
${prompts([
  "Make me a downloadable media plan for 1,00,000 Zepto pamphlets, A3, printing and distribution.",
  "Show my campaigns and which ones I can still edit.",
  "Get a fresh plan link for my latest campaign.",
  "Rename my latest campaign to Diwali Launch – Final.",
  "Remove the Zepto pamphlets from my latest campaign.",
])}
<h2 id="agency">Agency</h2>
${prompts([
  "Show my campaigns that can still take items.",
  "Add Zepto pamphlets, A3, to my Akasa Q1 campaign.",
  "Create a new campaign with Mobile Van LED screens in Bengaluru: budget ₹5 lakh, requirement: product launch awareness.",
  "Get a fresh PowerPoint plan for my Akasa Q1 campaign.",
  "Rename my Akasa Q1 campaign to Akasa Q1 – Final.",
  "Remove the Mobile Van items from my Akasa Q1 campaign.",
])}
<h2 id="team">The Media Ant team</h2>
${prompts([
  "Show the campaigns assigned to me that are still New.",
  "Find all campaigns for the Akasa Air brand, across all AMs.",
  "Add Zepto pamphlets to the newest Akasa Air campaign and give me the admin-react link.",
  "Who is the AM on that campaign?",
  "Rename that campaign to Akasa Air – Metro Launch.",
  "Remove the Zepto pamphlets from that campaign.",
])}
`,
});

page({
  path: "docs/guides/rates.html", section: "guides", group: "", title: "Exact rates", crumb: "Exact rates",
  desc: "How tma_get_rate_quote works.",
  keywords: "quote rate price bag minimum gst billing combination",
  body: () => `
<p>The public media page shows a starting price. The exact price for <em>your</em> combination of choices is only worked out inside your <strong>bag</strong> on themediaant.com, so the connector does what you would do.</p>
${steps([
  "It finds the media and ad option you asked about.",
  "If the option is <strong>already in your bag</strong>, it reads the price from there.",
  "If not, it <strong>adds it, reads the price, and removes it straight away</strong>. Only that one item; nothing else in your bag changes.",
  "It works out the total exactly like the website: matching rate, minimum quantity, rounding, GST and final billing.",
])}
<h2>What you get back</h2>
${table(["Field", "Meaning"], [
  ["Choices", "The values used for each choice (short forms like “A3” or “90 gsm” are matched for you)."],
  ["Rack rate / TMA offer rate", "Card price and discounted price per unit."],
  ["Minimum quantity", "The option's minimum, or the smallest quantity that reaches minimum billing."],
  ["Subtotal, GST, final billing", "What you'd pay. Below the minimum, the minimum is used and the answer says so."],
])}
<h2>Good to know</h2>
<ul>
  <li><strong>Combinations that don't exist</strong> aren't guessed: the answer lists the values that are offered for each choice.</li>
  <li>Prices are <strong>remembered for 30 minutes</strong> for you, so repeat questions don't touch your bag.</li>
  <li><strong>"On Request"</strong> options keep that label; no price is shown.</li>
  <li><strong>"Unavailable"</strong> options (also Sold out, Coming soon and similar) can't be priced or added, just as the website disables them. The answer lists the media's options you <em>can</em> book.</li>
</ul>
<h2 id="compare">Compare several customizations</h2>
<p>Ask for several sizes, durations or targeting levels of the same ad option and you get <strong>one comparison table</strong>, for example Zepto pamphlets in A5, A4 and A3.</p>
${prompts(["Compare Zepto India pamphlet rates for A5, A4 and A3, distribution only."])}
<ul>
  <li>All customizations come from the <strong>same single price lookup</strong>: your bag is touched at most once, however many you compare.</li>
  <li>Name the customizations you want, or ask for <em>every</em> value of one choice (“all sizes”). Up to 12 at a time.</li>
  <li>Each row shows the TMA offer rate, minimum quantity, quantity priced, subtotal, GST and final billing. Each customization can have its own quantity.</li>
  <li>A combination that doesn't exist shows as <strong>Not offered</strong>, with the values that are.</li>
</ul>
${callout("info", "For now, a plan or campaign holds <strong>one customization per ad option</strong>. If you want, say, both A5 and A4 in a campaign, the assistant asks which one to add. Adding several customizations as separate line items is planned.")}`,
});

page({
  path: "docs/guides/plans.html", section: "guides", group: "", title: "Media plans", crumb: "Media plans",
  desc: "The Brand / Direct / Student plan flow (tma_download_plan).",
  keywords: "plan download maggie pdf pptx campaign reuse create bag",
  body: () => `
<p>Exactly what the website does for <strong>Bag → Move to My Campaign → Download Plan</strong>, done automatically.</p>
${steps([
  "<strong>Every item is priced first.</strong> If any combination isn't offered, it stops and nothing is created.",
  "The items are set up in your bag with your choices and quantities, and the setup is checked.",
  "<strong>Reuse or create</strong> (the website's rule): if your latest campaign is New or Planning, it's reused; otherwise a new campaign is created.",
  "Items that were already in your bag are <strong>put back</strong> with their earlier setup. Other bag items are never touched.",
  "You get the plan link (expires in about a day), the dashboard link, line items and totals.",
])}
${table(["Your latest campaign is…", "Then…", "Enquiry & email?"], [
  ["New or Planning", "It's reused: its earlier items are recorded, replaced with the new ones, and it's renamed after the plan.", "No"],
  ["Anything else", "A new campaign is created.", "Yes: The Media Ant's team gets an enquiry, and you get the plan email."],
])}
${callout("info", "Plan links are temporary. Ask for a <em>fresh plan link</em> any time (<code>tma_get_campaign_plan</code>). The file is a PDF or PowerPoint: The Media Ant decides per campaign. Getting a plan link marks the plan as viewed on that campaign.")}
<h2 id="size">How many items per plan</h2>
<ul>
  <li><strong>Up to 10 ad options per request.</strong> For more, the assistant makes the plan in batches. If a request is too big, it's refused <strong>before anything changes</strong>, with the batch size to use.</li>
  <li>Each ad option appears once per plan, with one customization. To compare customizations first, see <a href="rates.html#compare">Exact rates</a>.</li>
  <li>Options marked “Unavailable” on the website can't be added.</li>
</ul>`,
});

page({
  path: "docs/guides/campaigns.html", section: "guides", group: "", title: "Campaigns for agencies & the team", crumb: "Campaigns",
  desc: "List, add to and create campaigns (Agency), and work any campaign (The Media Ant team).",
  keywords: "campaign agency internal team add create list media space admin-react brief locations",
  body: () => `
<h2 id="agency">Agency</h2>
${steps([
  "<strong>Find the campaign:</strong> <em>“Show my campaigns that can still take items.”</em> (<code>tma_list_campaigns</code>)",
  "<strong>Add to it:</strong> <em>“Add Zepto pamphlets to my Akasa Q1 campaign.”</em> (<code>tma_add_to_campaign</code>) Every item is priced first; your bag is restored afterwards.",
  "<strong>Or create one:</strong> the assistant asks for <strong>budget</strong>, <strong>1–5 locations</strong> and your <strong>requirement</strong>, then calls <code>tma_create_campaign</code>.",
  "You get the dashboard link and a fresh plan link (usually PowerPoint).",
])}
${callout("warn", "Campaigns that are Ended, Completed, Expired, Cancelled or already paid for a plan can't take new items, as on the website. Ambiguous locations (e.g. “Springfield”) are listed so you can pick the right one.")}
<p>Adds and new campaigns take <strong>up to 10 ad options per request</strong> (bigger requests are refused before anything changes, with the batch size to use). Options marked “Unavailable” on the website can't be added.</p>
<h2 id="team">The Media Ant team</h2>
${steps([
  "<strong>Search:</strong> by name, status, brand or AM email. Default is your own campaigns; ask for all AMs to widen it.",
  "<strong>Add:</strong> media options are staged in the campaign's <strong>media space</strong>, for review in admin-react. Options marked “Unavailable” are refused before anything changes.",
  "<strong>Hand-off:</strong> the answer includes the admin-react link and a structured summary (campaign, customer, AM, items, totals) that another tool or a colleague can act on.",
])}
${table(["If the campaign is…", "The answer says"], [
  ["Assigned to you", "Nothing extra."],
  ["Assigned to another AM", "“This campaign is not assigned to you. It's assigned to {AM name} ({email}).”"],
  ["Not assigned", "“This campaign is not assigned to any AM yet.”"],
])}
<p>A plan link is only generated when you ask for it, because generating one marks the plan as viewed on the customer's campaign.</p>`,
});

page({
  path: "docs/guides/edit.html", section: "guides", group: "", title: "Rename & remove", crumb: "Rename & remove",
  desc: "Rename campaigns, and remove ad options with your approval.",
  keywords: "rename remove delete approval code preview edit campaign items",
  body: () => `
<h2>Rename a campaign</h2>
${prompts(["Rename my Akasa campaign to “Akasa Q1 – final”."])}
<p>Customers rename their own campaigns; The Media Ant team can rename any (the answer says whose it is). Every rename is recorded.</p>
<h2>Remove items, only with your approval</h2>
${steps([
  "The assistant lists the campaign's items. <strong>Nothing is removed.</strong>",
  "You pick what to remove. The assistant shows an <strong>exact preview</strong>: what goes, what stays. <strong>Still nothing is removed.</strong>",
  "Only after you say <strong>yes</strong> are the items removed. The assistant then shows what's left.",
])}
${callout("info", "Behind the scenes, step 2 issues a one-time approval code valid for 10 minutes, for exactly those items. The assistant can't remove anything without it, so it has to show you the preview first.")}
${table(["Rule", "Brand / Direct / Agency", "The Media Ant team"], [
  ["Which campaigns", "Your own", "Any"],
  ["When items can be removed", "While the campaign is New or Planning", "Any status"],
  ["Last item", "A campaign always keeps at least one item", "Same"],
])}
<p>Items staged in a campaign's media space are managed in admin-react, not here.</p>`,
});

// ================= REFERENCE =================
const TOOLS = [
  { stage: "discover", name: "tma_search_media", who: "Everyone", write: false, title: "Search media",
    what: "Searches the marketplace by text, vertical or ad option, like the website's search bar.",
    inputs: [["query", "Free text, e.g. “newspaper mumbai”"], ["vertical", "e.g. digital, ctv, radio, newspaper, outdoor"], ["ad_option_id", "Restrict to media offering an ad option"], ["limit / offset", "1–30 per page, and paging"], ["include_filters", "Also return vertical and ad-option filters"]],
    returns: "Name, vertical, slug, page link, category, locality, reach, minimum billing and ad options per media." },
  { stage: "discover", name: "tma_get_media", who: "Everyone", write: false, title: "Media details",
    what: "A media's full public profile and every ad option with its rates.",
    inputs: [["url", "The media's themediaant.com page"], ["vertical + url_slug", "Alternative to url (from search)"]],
    returns: "Overview, key stats, audience, genres/languages, billing range, FAQs, related media, ad options with card and discounted rates." },
  { stage: "discover", name: "tma_get_media_option", who: "Everyone", write: false, title: "Ad option details",
    what: "One ad option in full, with its attachment links to cite.",
    inputs: [["url", "Media or ad option page"], ["option", "Option slug, name or id"]],
    returns: "Description, rates, choices that affect price, specs, SOP, execution details, reference artworks, attachment links (marked as third-party data)." },
  { stage: "price", name: "tma_get_rate_quote", who: "Everyone", write: true, title: "Exact rate quote",
    what: "The exact price for a specific combination, or a comparison of several customizations. May briefly add and remove one item in your bag.",
    inputs: [["url / vertical + url_slug", "The media"], ["option", "The ad option"], ["selections", "Choice → value, e.g. {Size: A3}; shared by all variants"], ["quantity / quantities", "Optional; defaults to the minimum"], ["variants", "Optional: up to 12 customizations to compare, e.g. [{selections: {Size: A5}}, {selections: {Size: A4}}], each with its own quantity if needed"], ["compare_choice", "Optional: price every value of one choice, e.g. Size"]],
    returns: "Choices used, rack and offer rate, minimum quantity, subtotal, GST, final billing; or the valid choices if a combination isn't offered. With variants / compare_choice: one comparison table from a single price lookup. Options marked Unavailable are refused." },
  { stage: "plan", name: "tma_download_plan", who: "Brand · Direct · Student", write: true, title: "Download a media plan",
    what: "The website's Download Plan flow: reuses your latest New/Planning campaign or creates one.",
    inputs: [["items", "Up to 10 ad options per call, with choices and quantities (one customization each)"], ["plan_name", "Optional name for a reused campaign"]],
    returns: "Plan link, dashboard link, line items, totals, and notes on what changed." },
  { stage: "plan", name: "tma_get_campaign_plan", who: "Everyone", write: true, title: "Fresh plan link",
    what: "A new plan link and totals for an existing campaign. Marks the plan as viewed.",
    inputs: [["campaign_id", "Id, or a dashboard / admin-react link"]],
    returns: "Plan link (PDF or PowerPoint), dashboard link, line items, totals." },
  { stage: "campaigns", name: "tma_list_campaigns", who: "Everyone", write: false, title: "List / search campaigns",
    what: "Your campaigns (The Media Ant team: anyone's, with filters).",
    inputs: [["name", "Text in the campaign name"], ["only_can_add / limit", "Agency & Brand: filter and size"], ["status, brand, am_agent_email, all_agents, page", "The Media Ant team: filters and paging"]],
    returns: "Name, status, brand, id; plus “can add” (Agency), “can remove” (Brand) or AM agent (team)." },
  { stage: "campaigns", name: "tma_add_to_campaign", who: "Agency · Team", write: true, title: "Add to a campaign",
    what: "Adds ad options to an existing campaign. Team adds are staged in the media space.",
    inputs: [["campaign_id", "From tma_list_campaigns"], ["items", "Up to 10 ad options per call, with choices and quantities"], ["include_plan_link", "Team only: also generate a plan link"]],
    returns: "Agency: dashboard and plan links. Team: admin-react link, hand-off summary, “assigned to” line." },
  { stage: "campaigns", name: "tma_create_campaign", who: "Agency", write: true, title: "Create a campaign",
    what: "Creates a new campaign with ad options and a brief.",
    inputs: [["items", "Up to 10 ad options per call"], ["budget", "Total budget in INR"], ["locations", "1–5 places"], ["requirement", "What the campaign is for"], ["associated_email", "Optional; defaults to yours"]],
    returns: "Dashboard and plan links; says clearly if The Media Ant added the items to an existing campaign instead." },
  { stage: "edit", name: "tma_rename_campaign", who: "Everyone", write: true, title: "Rename a campaign",
    what: "Renames your campaign (team: any campaign).",
    inputs: [["campaign_id", "From tma_list_campaigns"], ["new_name", "1–120 characters"]],
    returns: "Before and after names, link." },
  { stage: "edit", name: "tma_remove_from_campaign", who: "Everyone", write: true, title: "Remove items (with approval)",
    what: "Removes ad options from a campaign only after the user approves an exact preview.",
    inputs: [["campaign_id", "From tma_list_campaigns"], ["item_ids", "Step 2: items to remove (from step 1)"], ["approval_code", "Step 3: only after the user approved"]],
    returns: "Step 1: items with ids. Step 2: preview and approval code. Step 3: what was removed and what remains." },
  { stage: "account", name: "tma_my_account", who: "Everyone", write: false, title: "My account",
    what: "Who you're signed in as, your account type and what you can do.",
    inputs: [], returns: "Name, email, account type, capabilities; warns if the type changed since connecting." },
];
const STAGES = [["discover", "Discover"], ["price", "Price"], ["plan", "Plans"], ["campaigns", "Campaigns"], ["edit", "Edit"], ["account", "Account"]];

page({
  path: "docs/reference/index.html", section: "reference", group: "", title: "Reference", crumb: "Reference",
  desc: `All ${TOOLS.length} tools, who gets them, and what they can change.`,
  keywords: "reference tools list",
  body: () => `
<p><strong>Server URL:</strong> <code>${MCP_URL}</code> · Streamable HTTP · OAuth 2.1 + PKCE · ${TOOLS.length} tools.</p>
<p>Every tool accepts <code>response_format</code>: <code>markdown</code> (default) or <code>json</code>.</p>
${STAGES.map(([id, label]) => `<h2 id="${id}">${label}</h2>${table(["Tool", "Who", "What it does", "Changes your account?"], TOOLS.filter((t) => t.stage === id).map((t) => [`<a href="tools.html#${t.name}"><code>${t.name}</code></a>`, t.who, t.what, t.write ? "Yes" : "No"]))}`).join("")}`,
});

page({
  path: "docs/reference/tools.html", section: "reference", group: "", title: "Tools", crumb: "Tools",
  desc: "Every tool's inputs and outputs.",
  keywords: TOOLS.map((t) => t.name).join(" "),
  sub: TOOLS.map((t) => [t.name, `#${t.name}`]),
  body: () => STAGES.map(([id, label]) => `<h2 id="${id}">${label}</h2>${TOOLS.filter((t) => t.stage === id).map((t) => `
<div class="tool" id="${t.name}">
  <div class="tool-head"><h3>${t.name}</h3><span class="badge who">${t.who}</span><span class="badge ${t.write ? "write" : "read"}">${t.write ? "Changes data" : "Read-only"}</span></div>
  <div class="tool-body">
    <p><strong>${t.title}.</strong> ${t.what}</p>
    ${t.inputs.length ? table(["Input", "Meaning"], t.inputs.map(([k, v]) => [`<code>${k}</code>`, v])) : "<p>No inputs.</p>"}
    <p><strong>Returns:</strong> ${t.returns}</p>
  </div>
</div>`).join("")}`).join(""),
});

page({
  path: "docs/reference/messages.html", section: "reference", group: "", title: "Messages & errors", crumb: "Messages",
  desc: "What the connector's messages mean and what to do.",
  keywords: "errors messages expired reconnect not offered approval 1102 1027",
  body: () => `
${table(["You see", "What it means", "What to do"], [
  ["Your TMA session expired. Disconnect and reconnect…", "The Media Ant ended your session.", "Disconnect and reconnect the connector."],
  ["Your account type has changed…", "Your account type differs from when you connected.", "Disconnect and reconnect to get the right tools. Nothing was changed."],
  ["This combination of choices isn't offered", "That mix of choices has no rate.", "Pick one of the listed values."],
  ["… is marked “Unavailable” on The Media Ant, so it can't be priced or added", "The website disables this ad option (also Sold out, Coming soon and similar).", "Choose one of the options the answer lists as bookable."],
  ["… items is more than one request can handle. Nothing was changed.", "The request needs more steps than one connector request allows.", "Send the items in batches of the size given (usually up to 10). Nothing needs undoing."],
  ["Could not reach The Media Ant API (timed out …)", "The Media Ant was slow to answer.", "Try again in a minute."],
  ["For now a plan or campaign holds one customization of each ad option", "Several customizations of one option (e.g. A5 and A4) can be compared, but not yet added as separate line items.", "Choose one customization to add."],
  ["This campaign isn't one of yours", "Customers can only change their own campaigns.", "Use tma_list_campaigns to find the right id."],
  ["Items can't be added to … (status is Ended)", "The campaign is closed for new items.", "Pick another campaign or create a new one."],
  ["Items can only be removed while a campaign is New or Planning", "The campaign has moved on.", "Contact The Media Ant team."],
  ["A campaign must keep at least one item", "Removing everything isn't allowed.", "Leave at least one item."],
  ["This approval code isn't valid", "Expired (10 min), already used, or for another campaign.", "Get a new preview and approve again."],
  ["The Media Ant couldn't generate the plan right now", "A temporary error on The Media Ant's side.", "Open the dashboard link, or ask again later."],
  ["Too many codes requested", "Sign-in code limit reached.", "Wait a few minutes."],
])}
<h2>Platform errors</h2>
${table(["Code", "Meaning"], [
  ["Error 1102", "A request used more computing time than allowed. Retry once; persistent cases are being addressed."],
  ["Error 1027", "Daily request limit reached on the hosting plan; resets at 00:00 UTC."],
])}`,
});

// ================= OPERATE =================
page({
  path: "docs/operate/index.html", section: "operate", group: "", title: "Operate", crumb: "Operate",
  desc: "Privacy, limits, safety rules, changelog and support.",
  keywords: "operate trust",
  body: () => `
<p>How the connector handles your data, its limits, and how it changes over time.</p>
${cards([
  { title: "Privacy & data", text: "What's stored, where, for how long, and who sees what.", href: "privacy.html", go: "Open" },
  { title: "Limits & safety", text: "What the connector never shows or does, and current limits.", href: "limits.html", go: "Open" },
  { title: "Changelog", text: "What shipped when.", href: "changelog.html", go: "Open" },
  { title: "Support", text: "How to get help.", href: "support.html", go: "Open" },
])}`,
});

page({
  path: "docs/operate/privacy.html", section: "operate", group: "", title: "Privacy & data", crumb: "Privacy & data",
  desc: "What the connector stores and who sees what.",
  keywords: "privacy data storage token encrypted logs retention",
  body: () => `
${table(["Data", "Where", "How long"], [
  ["Your The Media Ant session", "Encrypted in your sign-in record; never sent to the AI app", "Until you disconnect, or about 30 days"],
  ["Account type check", "The connector's storage", "10 minutes"],
  ["Recent rate lookups", "The connector's storage, per user", "30 minutes"],
  ["Plan log (items replaced in a reused campaign)", "The connector's storage, per user", "180 days"],
  ["Activity log (team adds, renames, removals)", "The connector's storage", "180 days"],
  ["Sign-in page state", "The connector's storage", "10 minutes"],
  ["Operational logs (which tool ran, success or failure, error type, duration, public media page names)", "Cloudflare's logs", "A few days (Cloudflare's log retention)"],
])}
<p>Operational logs help find and fix problems. They <strong>never</strong> contain your session token, sign-in code, email, name, campaign names or what you typed.</p>
<h2>Who sees what</h2>
<ul>
  <li><strong>Your AI app</strong> sees your messages and tool results, under its own privacy policy.</li>
  <li><strong>The Media Ant</strong> sees the same account activity as on the website.</li>
  <li><strong>The connector</strong> never logs your session token or sign-in code, and never returns them in any answer.</li>
</ul>
<h2>Hosting</h2>
<p>The connector runs on Cloudflare Workers. Data stays in Cloudflare's storage for the times above.</p>`,
});

page({
  path: "docs/operate/limits.html", section: "operate", group: "", title: "Limits & safety", crumb: "Limits & safety",
  desc: "What the connector never shows or does, and current limits.",
  keywords: "limits safety on request attachments bag",
  body: () => `
<h2>Never shown</h2>
<ul>
  <li>Prices for “On Request” or “Unavailable” options (the label is kept).</li>
  <li>Your session token or sign-in code, in answers or in logs.</li>
</ul>
<h2>Never done</h2>
<ul>
  <li>Touching other items in your bag. A quote adds and removes only the one item it checks, even when comparing several customizations.</li>
  <li>Adding options the website marks “Unavailable”.</li>
  <li>Starting a plan or add that's too big to finish: it's refused before anything changes, with the batch size to use.</li>
  <li>Guessing a price for a combination that doesn't exist.</li>
  <li>Removing items without your approval of an exact preview, or removing a campaign's last item.</li>
</ul>
<h2>Current limits</h2>
<ul>
  <li><strong>Attachments</strong> (spec sheets, area lists, SOPs) are shared as links; their contents aren't read.</li>
  <li><strong>Plan links</strong> expire in about a day; ask for a fresh one any time.</li>
  <li><strong>Up to 10 ad options</strong> per plan, add or new campaign request; bigger requests are made in batches.</li>
  <li><strong>One customization per ad option</strong> in a plan or campaign for now. Compare as many as 12 in a quote.</li>
  <li>Very large media pages can occasionally hit a computing limit (Error 1102); retry once.</li>
  <li>During the pilot, sign-in may be limited to certain email domains.</li>
</ul>`,
});

page({
  path: "docs/operate/changelog.html", section: "operate", group: "", title: "Changelog", crumb: "Changelog",
  desc: "What shipped when.",
  keywords: "changelog versions release notes",
  body: () => `
${table(["Version", "Date", "What changed"], [
  ["0.7.1", "1 Dec 2026", "Compare several customizations of an ad option (e.g. A5, A4 and A3) in one table. Options marked Unavailable are refused. Plans and adds use fewer steps and say up front when to split a big request (up to 10 items), so they no longer fail half-way. Operational logs for troubleshooting (no personal data)."],
  ["0.7.0", "1 Dec 2026", "Rename campaigns and remove items with approval, for everyone. Brand/Direct/Student can list their campaigns."],
  ["0.6.0", "1 Dec 2026", "Account types: Brand/Direct/Student, Agency and The Media Ant team, each with its own tools. Campaign list, add and create. Account type checks with reconnect warnings."],
  ["0.5.0", "25 Nov 2026", "Hosted connector for Claude, ChatGPT and other MCP apps, with OAuth sign-in. Attachments shared as links."],
])}`,
});

page({
  path: "docs/operate/support.html", section: "operate", group: "", title: "Support", crumb: "Support",
  desc: "How to get help.",
  keywords: "support help contact",
  body: () => `
<h2>Questions and feedback about the MCP server</h2>
<p>For questions, bug reports, ideas or feedback about TMA Marketplace MCP, email:</p>
<div class="fields">${field("Email", SUPPORT_EMAIL)}</div>
<p><a class="btn primary" href="mailto:${SUPPORT_EMAIL}?subject=TMA%20Marketplace%20MCP%20feedback">Email us ${I.arrow}</a></p>
<p>It helps to include which AI app you use (Claude, ChatGPT, …), your account type, what you asked, and what you expected.</p>
<h2>Before you write</h2>
<ul>
  <li>Ask <em>“Who am I signed in as on The Media Ant?”</em>: <code>tma_my_account</code> shows your account type and flags anything that needs a reconnect.</li>
  <li>Session or account type messages: disconnect and reconnect the connector in your AI app.</li>
  <li>Answers that seem off: try a more capable AI model, or ask for an exact quote to check the numbers. See <a href="../../index.html#ai-model">how answer quality works</a>.</li>
</ul>
<h2>Rates, campaigns and bookings</h2>
<p>For questions about rates, campaigns, plans or bookings themselves, contact your The Media Ant account manager or reach the team via <a href="${SITE}/contact-us" target="_blank" rel="noopener">themediaant.com/contact-us</a>.</p>
`,
});

// ================= LANDING =================
const FAQ = [
  ["What do I need?", "A The Media Ant account and an AI app that supports custom MCP connectors (Claude, ChatGPT, Claude Code and others)."],
  ["Is it safe to connect my account?", "Yes. You sign in on The Media Ant's page with a one-time code. Your session is stored encrypted and never sent to the AI app. Disconnect any time in your AI app's settings."],
  ["Does the answer quality depend on the AI model?", "Yes. TMA Marketplace MCP is the access layer: it gives your assistant accurate marketplace data, exact prices and actions in your account. Understanding your request, choosing the right tools, combining results and explaining them is done by the AI model you use. A more capable model gives better plans and explanations, so pick the most capable model your app offers for planning work."],
  ["Why did an item flash in my bag?", "That was a price check: exact rates are only worked out in the bag, so the item was added, read and removed straight away. Only that item."],
  ["Will asking for prices create sales enquiries?", "No. Only creating a plan or campaign can, and only when the website would."],
  ["Can it remove things from my campaigns?", "Only after you approve an exact preview of what will be removed. A campaign always keeps at least one item."],
  ["Does it read attachments like spec sheets?", "Not yet. It shares them as links you can open and cite."],
];

const landing = () => `
<section class="band hero grid-bg">
  <h1>Plan media with <em>your AI assistant</em></h1>
  <p>Connect Claude, ChatGPT or any MCP app to The Media Ant's marketplace. Find media, get exact rates and build campaigns, in plain language.</p>
  <div class="actions">
    <a class="btn primary" href="docs/start/connect.html">Connect your AI app ${I.arrow}</a>
    <a class="btn" href="docs/index.html">Read the docs</a>
  </div>
  <div class="note">Works in <span class="chip on">Claude</span><span class="chip">ChatGPT</span><span class="chip">Claude Code</span><span class="chip">any MCP app</span></div>
</section>
<section class="band cols">
  <div class="col"><div class="k">Account types</div><div class="v">3</div><div class="d">Brand &amp; Direct · Agency · The Media Ant team</div></div>
  <div class="col"><div class="k">Tools</div><div class="v">${TOOLS.length}</div><div class="d">Search, quote, plan, campaigns &amp; edits</div></div>
  <div class="col"><div class="k">Setup</div><div class="v">2 min</div><div class="d">One URL, sign in with a 4-digit code</div></div>
</section>
<section class="band cols">
  <a class="col" href="docs/start/connect.html"><div class="num">01 · Connect</div><h3>Add the connector</h3><p>Paste one URL into your AI app's custom connector screen.</p><div class="tag">No install</div></a>
  <a class="col" href="docs/start/sign-in.html"><div class="num">02 · Sign in</div><h3>Use your TMA account</h3><p>Email and a one-time code on The Media Ant's page. The code never goes through the chat.</p><div class="tag">OAuth 2.1</div></a>
  <a class="col" href="docs/guides/prompts.html"><div class="num">03 · Ask</div><h3>Plan in plain language</h3><p>“Exact price for 1 lakh Zepto pamphlets?” “Add this to my Akasa campaign.”</p><div class="tag">Try a prompt</div></a>
</section>
<section class="band band-pad">
  <div class="label">01 / What it is</div>
  <h2 class="big">The Media Ant, inside your AI app</h2>
  <p class="intro">An MCP connector that lets your assistant work The Media Ant's marketplace for you, as you, with the same rules as the website.</p>
  ${cards([
    { num: true, icon: I.search2, title: "Find the right media", text: "Search across verticals and open any media or ad option: audience, reach, rates, specs and SOPs." },
    { num: true, icon: I.chart, title: "Exact prices", text: "Rates for your exact choices, with minimum quantity, GST and final billing, matching the website." },
    { num: true, icon: I.doc, title: "Plans and campaigns", text: "Downloadable media plans, client campaigns for agencies, and any-campaign work for the team." },
    { num: true, icon: I.shield, title: "Safe by default", text: "Your session stays encrypted, answers show only what the website shows, and risky changes need your approval." },
  ])}
</section>
<section class="band band-pad">
  <div class="label">02 / For every account</div>
  <h2 class="big">One connector, three flows</h2>
  <p class="intro">The connector reads your account type at sign-in and offers the flow you know from themediaant.com.</p>
  ${cards([
    { num: true, eyebrow: "Brand · Direct · Student", title: "Download a plan", text: "Bag → Download Plan, done for you. Reuses your latest New/Planning campaign or creates one.", href: "docs/start/account-types.html#brand", go: "Learn more" },
    { num: true, eyebrow: "Agency", title: "Client campaigns", text: "Pick a campaign or create one with a brief. Plans usually as PowerPoint.", href: "docs/start/account-types.html#agency", go: "Learn more" },
    { num: true, eyebrow: "The Media Ant team", title: "Any campaign", text: "Search all campaigns, add media, hand off to admin-react.", href: "docs/start/account-types.html#internal", go: "Learn more" },
  ])}
</section>
<section class="band band-pad" id="ai-model">
  <div class="label">03 / How good are the answers?</div>
  <h2 class="big">The AI model does the thinking</h2>
  <p class="intro">TMA Marketplace MCP is the <strong>access layer</strong> to The Media Ant. The quality of what you get back depends on the intelligence of the AI model you use.</p>
  <div class="split">
    <div><div class="label" style="margin:0">The connector provides</div><h3>Accurate access</h3><ul>
      <li>Live marketplace data: media, ad options, specs</li>
      <li>Exact prices with the website's own maths</li>
      <li>Actions in your account: plans and campaigns</li>
      <li>Safety rules and approval for risky changes</li></ul></div>
    <div><div class="label" style="margin:0">Your AI model provides</div><h3>Understanding &amp; judgement</h3><ul>
      <li>Understanding what you're asking for</li>
      <li>Choosing which tools to use, and in what order</li>
      <li>Comparing options and building the plan</li>
      <li>Explaining results clearly</li></ul></div>
  </div>
  ${callout("info", "For planning work, pick the <strong>most capable model</strong> your AI app offers, be specific about budget, locations and goals, and check key numbers with an exact quote before you create a plan.")}
</section>
<section class="band band-pad" id="faq">
  <div class="label">04 / Details</div>
  <h2 class="big">Frequently asked questions</h2>
  <div class="faq">
    ${FAQ.map(([q, a], i) => `<details><summary><span class="n">${String(i + 1).padStart(2, "0")}</span>${q}<span class="pm">+</span></summary><div class="a">${a}</div></details>`).join("")}
  </div>
</section>
<section class="band cta-band grid-bg">
  <div class="label">Get started</div>
  <h2>Ready to plan with AI?</h2>
  <p>Add the connector to your AI app and ask your first question in about two minutes.</p>
  <div class="actions">
    <a class="btn primary" href="docs/start/connect.html">Connect your AI app ${I.arrow}</a>
    <a class="btn" href="docs/guides/prompts.html">See example prompts</a>
  </div>
</section>`;

// ---- layout ----
const SECTIONS = [["home", "Home", "docs/index.html"], ["start", "Start", "docs/start/index.html"], ["guides", "Guides", "docs/guides/index.html"], ["reference", "Reference", "docs/reference/index.html"], ["operate", "Operate", "docs/operate/index.html"]];

function rel(fromPath, toPath) {
  const depth = fromPath.split("/").length - 1;
  return "../".repeat(depth) + toPath;
}

const slug = (s) => s.replace(/<[^>]+>/g, "").toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Splits a page body into lined sections at each <h2>, gives every h2 an id, and returns the "On this page" list. */
function sectionize(html) {
  const toc = [];
  const parts = html.split(/(?=<h2[\s>])/);
  const intro = parts[0].trim();
  const secs = parts.slice(1).map((part) =>
    part.replace(/^<h2([^>]*)>([\s\S]*?)<\/h2>/, (m, attrs, text) => {
      let id = (attrs.match(/id="([^"]+)"/) || [])[1];
      if (!id) {
        id = slug(text);
        attrs = `${attrs} id="${id}"`;
      }
      toc.push([text.replace(/<[^>]+>/g, ""), id]);
      return `<h2${attrs}>${text}</h2>`;
    }),
  );
  return { intro, secs, toc };
}

function head(title, desc, base, extraHead = "") {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>${extraHead}
<meta name="description" content="${esc(desc)}">
<link rel="icon" type="image/png" href="${base}assets/favicon.png">
<link rel="apple-touch-icon" href="${base}assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap">
<link rel="stylesheet" href="${base}assets/site.css">
<script>try{var t=localStorage.getItem("tma-docs-theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
</head>`;
}

function header(base, active) {
  return `<header class="bar site-header"><div class="frame">
  <a class="brand" href="${base}index.html"><img src="${LOGO}" alt=""><span><span class="full">TMA Marketplace MCP</span><span class="short">TMA MCP</span><small>by The Media Ant</small></span></a>
  <nav class="nav">
    <a href="${base}index.html" class="hide-sm${active === "home" ? " active" : ""}">Home</a>
    <a href="${base}docs/index.html"${active === "docs" ? ' class="active"' : ""}>Docs</a>
    <a class="hide-sm" href="${base}docs/reference/index.html">Tools</a>
    <a class="hide-sm" href="${base}index.html#faq">FAQ</a>
    ${active === "docs" ? `<button class="icon-btn menu-btn" id="menu-btn" aria-label="Menu">${I.menu}</button>` : ""}
    <button class="icon-btn" id="theme-toggle" aria-label="Toggle dark mode">${I.moon}</button>
    <a class="cta-btn" href="${base}docs/start/connect.html">Connect</a>
  </nav>
</div></header>`;
}

function searchDialog() {
  return `<div class="search-dialog" id="search-dialog" role="dialog" aria-label="Search docs"><div class="search-box"><input id="search-input" placeholder="Search the docs…" autocomplete="off"><div class="search-results" id="search-results"></div></div></div>`;
}

function footer(base) {
  return `<footer class="frame site-footer">
  <div class="foot-cols">
    <div>
      <div class="foot-brand"><img src="${LOGO}" alt="">TMA Marketplace MCP</div>
      <p>The Media Ant's connector for Claude, ChatGPT and other MCP apps. Plan, price and book advertising in plain language.</p>
      <a class="mail" href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>
    </div>
    <div><h4>Docs</h4>
      <a href="${base}docs/start/index.html">Start</a><a href="${base}docs/guides/index.html">Guides</a><a href="${base}docs/reference/index.html">Reference</a><a href="${base}docs/operate/index.html">Operate</a></div>
    <div><h4>Connect</h4>
      <a href="${base}docs/start/connect.html#claude">Claude</a><a href="${base}docs/start/connect.html#chatgpt">ChatGPT</a><a href="${base}docs/start/connect.html#claude-code">Claude Code</a><a href="${base}docs/guides/prompts.html">Example prompts</a></div>
    <div><h4>Resources</h4>
      <a href="${SITE}" target="_blank" rel="noopener">themediaant.com</a><a href="${base}docs/operate/support.html">Support</a><a href="${base}docs/operate/changelog.html">Changelog</a><a href="https://modelcontextprotocol.io" target="_blank" rel="noopener">Model Context Protocol</a></div>
  </div>
  <div class="foot-bottom"><span>© 2026 The Media Ant</span><span>TMA Marketplace MCP v${VERSION} · Updated ${UPDATED}</span></div>
</footer>
<script src="${base}assets/search-index.js"></script><script src="${base}assets/site.js"></script>`;
}

function docPage(p) {
  const base = rel(p.path, "");
  const sectionPages = pages.filter((x) => x.section === p.section);
  const order = pages.filter((x) => x.path.startsWith("docs/"));
  const i = order.indexOf(p);
  const prev = order[i - 1];
  const next = order[i + 1];
  const sectionLabel = SECTIONS.find((s) => s[0] === p.section)[1];
  const sidebar = SECTIONS.map(([id, label]) => {
    const list = pages.filter((x) => x.section === id);
    return `<div class="group">${label}</div>` +
      list.map((x) => {
        const link = `<a href="${rel(p.path, x.path)}"${x === p ? ' class="active"' : ""}>${esc(x.crumb === "TMA Marketplace MCP" ? "Overview" : x.crumb)}</a>`;
        const subs = x === p && x.sub ? x.sub.map(([t, h]) => `<a class="sub" href="${h}">${esc(t)}</a>`).join("") : "";
        return link + subs;
      }).join("");
  }).join("");
  const crumbs = [`<a href="${rel(p.path, "docs/index.html")}">Docs</a>`];
  if (p.section !== "home") {
    const sectionIndex = sectionPages[0];
    crumbs.push(sectionIndex === p ? esc(sectionLabel) : `<a href="${rel(p.path, sectionIndex.path)}">${esc(sectionLabel)}</a>`);
    if (sectionIndex !== p) crumbs.push(esc(p.crumb));
  } else crumbs.push(esc(p.crumb));
  const { intro, secs, toc } = sectionize(p.body());
  return `${head(`${p.title} · TMA Marketplace MCP`, p.desc, base)}
<body data-base="${base}">
${header(base, "docs")}
<div class="bar doc-tabs"><div class="frame"><span class="spacer"></span>${SECTIONS.map(([id, label, path]) => `<a href="${rel(p.path, path)}"${id === p.section ? ' class="active"' : ""}>${label}</a>`).join("")}
  <button class="search-btn" id="search-btn">${I.search}<span class="label-text">Search…</span><kbd>Ctrl K</kbd></button></div></div>
<div class="frame doc-layout">
  <aside class="sidebar">${sidebar}</aside>
  <main class="doc-main">
    <section class="doc-sec">
      <div class="crumbs">${crumbs.join('<span class="sep">/</span>')}</div>
      <h1>${esc(p.title)}</h1>
      <p class="lede">${esc(p.desc)}</p>
      ${intro}
    </section>
    ${secs.map((s) => `<section class="doc-sec">${s}</section>`).join("\n    ")}
    <section class="doc-sec pager-sec">
      <nav class="pager">${prev ? `<a href="${rel(p.path, prev.path)}"><small>← Previous</small><strong>${esc(prev.title)}</strong></a>` : "<span></span>"}${next ? `<a href="${rel(p.path, next.path)}"><small>Next →</small><strong>${esc(next.title)}</strong></a>` : ""}</nav>
    </section>
  </main>
  <aside class="toc">${toc.length ? `<div class="group">On this page</div>${toc.map(([t, id]) => `<a href="#${id}">${esc(t)}</a>`).join("")}` : ""}</aside>
</div>
${searchDialog()}
${footer(base)}
</body></html>
`;
}

function landingPage(base = "", extraHead = "") {
  return `${head("TMA Marketplace MCP · Plan media with your AI assistant", "Connect Claude, ChatGPT or any MCP app to The Media Ant's advertising marketplace.", base, extraHead)}
<body data-base="${base}">
${header(base, "home")}
<main class="frame">${landing()}</main>
${searchDialog()}
${footer(base)}
</body></html>
`;
}

// ---- write ----
const out = (path, html) => {
  const full = join(ROOT, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html);
};
// Doc pages get relative links written as if from their own folder; fix the card/inline links
// (written relative to the page) — they already are, since content uses page-relative hrefs.
for (const p of pages) out(p.path, docPage(p));
out("index.html", landingPage());
// GitHub Pages serves 404.html at whatever address was mistyped, so its relative links need a
// fixed base: the site's path on GitHub Pages (change if the repo or domain changes; "/" for a custom domain).
const PAGES_BASE = "/tma-marketplace-mcp-docs/";
out(
  "404.html",
  landingPage()
    .replace("<title>TMA Marketplace MCP · Plan media with your AI assistant</title>", `<title>Page not found · TMA Marketplace MCP</title>\n<base href="${PAGES_BASE}">`)
    .replace('<body data-base="">', `<body data-base="${PAGES_BASE}">`),
);
out("assets/search-index.js", `window.TMA_SEARCH_INDEX = ${JSON.stringify(pages.map((p) => ({ u: p.path, t: p.title, d: p.desc, k: p.keywords ?? "" })))};\n`);
out(".nojekyll", "");
console.log(`Built ${pages.length} docs pages + landing page into ${ROOT}`);
