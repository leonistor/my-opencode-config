# Resources

External tools and references worth keeping. Things that are *wired into* this
config live in `README.md`; this file is for candidates, comparisons, and links.

## Quota / usage tools

### Recommended: CodexBar (cross-provider view + standalone CLI)

A macOS menu-bar app **with a standalone CLI** (`codexbar`). It covers every
provider this setup uses and normalises each provider's quota shape.

- Repo: https://github.com/steipete/CodexBar — MIT, ~22.7k★, actively released (v0.87.0 installed, 2026-12-20).
- Providers include: **OpenCode Go, OpenRouter, OpenCode Zen, DeepSeek, z.ai/GLM** (+100 more).
- Standalone commands:
  ```bash
  codexbar usage  --provider opencodego --format json --pretty
  codexbar usage  --provider all --format json --pretty
  codexbar guard  --provider opencodego --window weekly --min-remaining 20 --json   # exit 0/1/69
  codexbar serve  --port 8080        # GET /usage, /cost for a statusline
  ```
- Install: `brew install --cask codexbar`, then app **Preferences → Advanced → Install CLI**
  (symlinks `codexbar` into `/usr/local/bin` and `/opt/homebrew/bin`).
- Caveats: macOS-first (Linux CLI builds exist). No tool reports opencode-go **per-model monthly
  dollars** — every implementation collapses Go to aggregate 5h/weekly/monthly from the same API.

**Why it is here and not wired in:** nothing quota-related is wired into OpenCode. CodexBar is used
directly — the menu bar for at-a-glance windows, plus a standalone CLI, a `guard` exit code for
scripts, and an HTTP endpoint for a statusline.

### Evaluated and rejected

- **`vbgate/opencode-mystatus`** — https://github.com/vbgate/opencode-mystatus.
  Providers: OpenAI, Zhipu AI, Z.ai, GitHub Copilot, Google Antigravity only — **no
  opencode-go, no OpenRouter**. Plugin-only (`/mystatus`), no standalone CLI, stale (last push
  2026-01-20). Not a fit.

## Model selection — oracle lane (2026-12-13)

> **Superseded 2026-12-21** — the oracle is now MiniMax M4; see the 2026-12-21 section below.

**Decision:** the oracle runs `opencode-go/kimi-k3.1-pro @ high` on Go Plus; `go-peak`
keeps the same oracle. No new subscription.

- The previous oracle, `deepseek-v4-pro`, is the **April 2026** release; the orchestrator is
  on October `deepseek-v4.1-flash`. On GPQA Diamond the April V4 Pro measures 53–75 across
  provider endpoints vs 91–92 for V4.1 Flash; the nearest AA v5.0.2 composite is 23.1 vs
  32.4. That matches the reported depth gap.
- At the last-7-day pace (190 turns, ~814/month) Kimi costs ~$30/mo, **25% of its $120
  Go Plus limit** (~+13 points of the shared monthly allowance). The live meter on 12-13
  was 5h 0% / weekly 28% / monthly 26%.
- **Gemini 4 Argon** is the best Go model (50.5 AA) but was rejected at **82% of its
  $60 limit**; **MiniMax M4** (46.7 AA, 16%) is the quota-cheaper fallback.
- Subscription routes compared: **ChatGPT Plus $20** (GPT-6.1 Sol, 54.7 AA, published
  15–160 msgs/5h, native sign-in) was the best subscription balance; **Claude Pro $20**
  (Opus 5.5, 59.1 AA) the higher ceiling but no published quota; **Copilot Pro $10**
  ($15 credits) covers only 20–40% of the lane; **Google AI Pro** is not supported
  (AI Ultra only); **Meta** has no usable subscription API.
- Full comparison, costs, quota math and wiring: `docs/research/oracle-model-options-2026-12-13.md`.

**Peak windows:** DeepSeek bills 2× Mon–Fri 01:00–04:00 and 06:00–10:00 UTC
(03:00–06:00 and 08:00–12:00 EET). `go-peak` moves orchestrator/fixer to `hy4-flash`;
the oracle was Kimi in both presets at 2026-12-13 (now MiniMax M4; see the
2026-12-21 section).

## Model selection — oracle lane (2026-12-20)

**Decision:** owner picked **Gemini 4 Argon @ high** for the oracle in both
`opencode-go` and `go-peak` (supersedes the 2026-12-13 Kimi pick as a trial for the
rest of this cycle). Revert to `kimi-k3.1-pro @ high` at the 2026-12-26 reset if the
burn is high.

- Argon is the only Go model clearly above Kimi on AA v5.0.2: 50.5 vs 46.6 (MiniMax M4
  ties at 46.7; everything else is lower). Google has routed Argon API calls to Gemini 4
  Carbon since 2026-12-15; Go still serves `gemini-4-argon` (Go API canary HTTP 200, and
  a fresh `opencode run --agent oracle` canary recorded `gemini-4-argon @ high` with
  `oracle-canary-ok`).
- At the last-7-day oracle mix (124 turns, 17.7/day; 11.9k fresh in / 1.6k out+reason /
  88.9k cache per turn) Argon costs ~$0.098/turn ≈ **$53/mo = 88% of its $60 Go Plus
  limit**. For the ~6 days left in the cycle it is ~17 allowance points vs ~5 on Kimi
  (+12), which fits the headroom; a full month of Argon plus the rest of the fleet would
  exceed the shared allowance (~135%), so this is not a permanent all-month lane.
- Live meter on 12-20: rolling 0% / weekly 28% / monthly 43% (reset 2026-12-26 06:11 UTC).
  Argon retains requests 55 days and `zdr: false`; Kimi was 0-day/ZDR.
- Full comparison, costs and wiring: `docs/research/oracle-model-options-2026-12-20.md`.

## Model selection — oracle lane (2026-12-21)

**Decision:** owner picked **MiniMax M4 @ max** for the oracle in both
`opencode-go` and `go-peak` (supersedes the 2026-12-20 Argon trial — the burn was
high). Revert path stays `kimi-k3.1-pro @ high` if M4's capability disappoints.

- The Argon trial billed **$15.79 in one day** (175 oracle turns on 2026-12-20/21,
  ~$0.09/turn, on its catalogue vector — just expensive) plus a $1.90 compaction;
  at that pace it would exhaust its $60 limit before the 2026-12-26 reset.
- MiniMax M4 ties Kimi on AA v5.0.2 (46.7 vs 46.6) at ~$0.019/turn on the measured
  mix (~5× cheaper than Argon, ~1/3 of Kimi); full `low\|medium\|high\|xhigh\|max`
  ladder, 1M ctx. `zdr:false` — verify privacy terms before sensitive oracle work.
- Same day, fixed `scripts/lane-rates.ts`: it read only `openrouter.models` from the
  models.dev cache, so every Go lane was skipped and the day reported "no warnings"
  on a $16 bill. It now prices all providers (`provider/model` keyed).
- Live meter on 12-21: see the usage endpoint; reset 2026-12-26 06:11 UTC.

## Other leads (not adopted)

- https://basemind.ai/start/installation/ — if basemind is a no-go:
  - https://github.com/ZaxbyHub/opencode-swarm
  - https://github.com/darrenhinde/OpenAgentsControl
- In a repo: `basemind scan`; DESIGN.md tools https://oh-my-design.kr/docs/en ;
  https://github.com/Goldziher/ai-rulez
- Skills source: https://github.com/TerminalSkills/skills
- Convex skills: https://github.com/waynesutton/convexskills
- Bug scanner (installed, not configured for OpenCode):
  https://github.com/Dicklesworthstone/ultimate_bug_scanner
- **Webcmd** (https://webcmd.dev/, `@agentrhq/webcmd`) — "browser infrastructure that
  learns": compiles repeated browser-agent workflows into durable `webcmd <site> <command>`
  CLI commands with structured output. Reviewed 2026-11-07: *not adopted* — it overlaps
  `webfetch`/`websearch` plus the `playwriter` skill, and its ~90% token-reduction claim is
  an illustrative placeholder, not a measured benchmark. Watch candidate if a repeated,
  auth-gated web-UI workflow ever appears (its COOKIE/INTERCEPT/UI strategies).

## MCP

- Inspect a server locally: `npx @modelcontextprotocol/inspector uvx --with "mcp<2" mcp-server-fetch`
  — from https://github.com/modelcontextprotocol/servers/issues/4560

## Agent memory

Evaluated 2026-10-25 for OpenCode **v2.1.4** on Apple Silicon (Bun 1.4.4, local Ollama running).
The constraints that remove most of the field: it must load on OpenCode V2 (the `plugins` array, a
`./server` export) and stay local — no cloud API key.

**Status 2026-12-06:** `opencode-mem` (the runner-up below) is enabled in `opencode.jsonc`; nothing
else here is wired in. `ctx` is installed and indexing on an hourly schedule — see its section.

### Recommended at the time: `@mathew-cf/opencode-memory`

https://github.com/mathew-cf/opencode-memory — memory as **git-tracked markdown**
(`~/opencode-memory/`, seven category dirs) plus local embeddings (~90 MB on `bunx … init`).

- Same philosophy as this config: the store is grep-able, diffable, reviewable; no opaque vector DB.
- Loads on V2 through the package's `./server` export. Ships a bundled skill, a search-first nudge at
  8 tool calls, a retrospective reminder at compaction, and `session_search` across OpenCode (also
  Pi and Codex) history — the actual "what did we decide last session" gap.
- No API key, no background model calls.

Trade-offs: young project; the store is global rather than per-repo (watch for cross-project bleed);
it auto-applies edit permissions for `~/opencode-memory/**`; and its prompt prefixes target only the
built-in subagents, so omo-slim's `explorer`/`orchestrator` will not get them (`explore`/`general`
are disabled here anyway).

Not chosen on 2026-11-17 — the owner enabled `opencode-mem` instead (below). It stays the option
that matches this repo's markdown-and-git philosophy, and the one to revisit if an opaque store,
a localhost service or its audit burden becomes the friction.

### Chosen 2026-11-17: `opencode-mem` (tickernelz)

https://github.com/tickernelz/opencode-mem — MIT, V2-native, ~1.9k stars and pushed daily
(evaluated at 2.42.0, published 2026-11-09; installed 3.1.1 on 2026-12-20). Local Turso/libSQL
vector store, 12+ local embedding models, automatic
capture, first-message context injection, web UI on `:4747`, TUI toasts. Enabled in
`opencode.jsonc`; tuning lives in `opencode-mem.jsonc` (Xenova embeddings, project scope, 60-day
retention, capture on the OpenRouter MiniMax lane).

Trade-offs as evaluated: heaviest footprint (`@tursodatabase` + `onnxruntime` native bindings, Apple
Silicon only — no Intel support), memory in an opaque SQLite audited through a web UI, one more
localhost service, and auto-extraction can be pointed at a model — keep it on local embeddings,
since a compression model would burn the lanes the presets are tuned to protect.

Ownership note: the earlier comment in `opencode.jsonc` disabled this package because "the ctx daemon
spins CPU". That was a different program — `ctx` (ctx.rs, next section). Verified against
opencode-mem's `package.json` (2.42.0 at the time): it depends on libsql/transformers/onnxruntime and has no ctx
dependency, so the CPU loop could not have come from it.

### `ctx` (ctx.rs) — history search across agents, indexing on a schedule

https://github.com/ctxrs/ctx — CLI plus skill, no plugin entry. `~/.local/bin/ctx` **2.7.1**
(installed 2026-12-14; `ctx upgrade check` reports it up to date) with the skill in
`~/.agents/skills/ctx`. Tantivy lexical search over OpenCode, Continue, Zed and Claude histories,
optional local-E5 semantic; no LLM cost. Replaced the frozen `opencode-history-search-v2`
(retired 2026-12-12).

**Re-checked 2026-12-06 — both 2.4.1 blockers are gone.** The V1→V2 in-place migration that 2.4.1
rejected as an ambiguous message-schema family now imports cleanly, and the
`SQLite source file changed while its read snapshot was active` retry loop no longer happens.

| | 2.4.1 (2026-11-17) | 2.6.0 (2026-12-06) |
| --- | --- | --- |
| OpenCode source | partial refresh, source failures, nothing indexed | 1,197 MB certified, 1,874 sessions, 97,426 events |
| Per pass | retries for minutes at 40–76% CPU | one scan, then `published`; 111.9 s |
| Index mode | `manual` was the only safe setting | `scheduled`, 60 min |

**What a pass costs — the part that still matters.** On macOS the cheap Linux-only selective stream
does not apply, so every pass is a full pass: ctx copies the whole 1.67 GB DB family into `~/.ctx/tmp`,
re-reads all 1.19 GB (94 k messages), rebuilds the Tantivy generation with ~19 index threads, and
until it was switched off also ran a Blame pass. One pass peaked at **188% of one core** for ~110 s
(read+stage 108 s, commit 3.8 s).
That is tolerable hourly and ruinous on the `auto` default, which watches `opencode.db-wal` and so
starts the next pass the moment the previous one ends: the daemon accumulated **53.5 CPU-hours in
61 hours** that way (started 2026-12-04 05:09, pid 1296).

Current settings (2026-12-06):

- `ctx index mode scheduled --interval-minutes 60` — the launchd agent `rs.ctx.daemon` stays
  supervised, filesystem watching is off, ~3% of one core, index up to an hour stale. Idle measured
  after the change: 4.9% of one core.
- `~/.ctx/config.toml` → `[blame] enabled = false` — no per-generation attribution pass; `ctx blame`
  goes stale, search is unaffected, and existing segments stay on disk (re-enabling needs
  `ctx import --all` to catch up).

Catch up on demand with `ctx import --incremental`; read only the published generation with
`ctx search … --refresh off`. The one remaining lever on the ~110 s per pass is history size (1.67 GB,
100 k `session_message` rows): pruning OpenCode history buys speed by deleting the history ctx exists
to search, so it is its own decision. `[sources] automatic = false` keeps only named roots if a whole
provider route ever needs to go.

**Retired 2026-12-12:** the frozen `opencode-history-search-v2` plugin entry and its
`~/Library/Application Support/opencode/opencode.db` symlink are gone. The old watch trigger — "drop
it when a ctx release fixes the import" — fired, and ctx indexes OpenCode independently of both.

### MCP route: Basic Memory

https://github.com/basicmachines-co/basic-memory — markdown + wikilinks beside your own notes, SQLite
index, `uvx basic-memory mcp`; any MCP client can read it (Claude, ChatGPT, Cursor). Goes under `mcp`
in `opencode.jsonc`, not `plugins`, so there is no plugin-loading risk — opencode-pty already lost a
release to the V2 subpath trap.

Trade-offs: tools only, no auto-injection or auto-capture (the agent writes when it decides to);
still 0.2x; adds a Python/uv server.

### Also considered

- **`@chiaboon/opencode-agent-memory`** — LanceDB vectors with **local Ollama** embeddings, zero
  runtime deps, tools only (`memory_store`/`recall`/`forget`). Best local fit on paper, but 26
  downloads/week and last published March 2026.
- **Rejected:** `opencode-supermemory` (cloud API key); `opencode-memory-plugin` (claude-mem port)
  and **Magic Context** (both spend model calls compressing and consolidating memories — the same
  budget the presets are tuned to protect); `mem0` (Docker Compose + Qdrant/Postgres for one user;
  OpenMemory MCP retired July 2026).

### Before wiring any of them

1. `AGENTS.md` stays authoritative; memory is scratch/recall. Two sources of truth drift.
2. Prefer explicit capture over auto-capture, or audit what auto-capture stores on a schedule.
3. Plugins load at process start — `opencode service restart` afterwards, then confirm the TUI
   reports no `plugins failed` and that the tools actually registered.

## Tutorials

- https://opencode.school/
- https://freedium-mirror.cfd/https://ai.sulat.com/the-definitive-guide-to-opencode-from-first-install-to-production-workflows-aae1e95855fb#skills-reusable-knowledge
