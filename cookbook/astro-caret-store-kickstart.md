# Astro + CaretCMS store kickstart

Reuse `~/work/zeno-store/zeno-astro-caret` as a convention source for a new store, without inheriting its brand, legal pages or stale records. Confirmed defaults (2026-12-12): thin infrastructure copy; upstream sources cloned fresh in `~/src` and pulled **at each kickstart only**; OpenSpec core specs minus `compliance-pages`; Agentation dev-only opt-in. No recurring automation.

## Use when / do not use

- **Use:** a new storefront anywhere under `~/work/` that wants Astro 7, CaretCMS editing, zeno's agent loop and OpenSpec from day one.
- **Do not use:** a non-Astro site, a static brochure with no CMS, or when you want a turnkey theme — fork `web-stacked/sterling-district` directly for that.

## One-time setup

1. **Source repos in `~/src`, shared by every store.** `~/src` may not exist. Never adapt `~/work/zeno-store/caretcms-fork`: its `origin` is `leonistor/caretcms`, so pulls from it hide upstream changes.
   ```bash
   mkdir -p ~/src
   git clone https://github.com/web-stacked/caretcms.git          ~/src/caretcms
   git clone https://github.com/web-stacked/sterling-district.git ~/src/sterling-district
   ```
   If a clone already exists, check `git -C <dir> remote get-url origin` equals the upstream URL before fetching; do not re-clone over local work. The old clones under `~/work/zeno-store/` are left alone — deleting them is a separate decision.
2. **Scaffold by copy, not by cloning zeno.** Copy:
   - Tooling: `astro.config.mjs` (rename hooks, keep both dev gates), `package.json` scripts, `tsconfig.json`, `eslint.config.js`, `prettier.config.mjs`, `.prettierignore`, `.gitignore`, `.env.example`, `playwright.config.ts`, `.opencode/opencode.jsonc`.
   - Generic libs: `src/lib/{routes,metadata,locale,http,lock,orders,bag,content}.ts` plus their `*.test.ts`, `src/content.config.ts` shape (rewrite schemas), `src/pages/sitemap.xml.ts`, `src/pages/robots.txt.ts`, `src/layouts/BaseLayout.astro`, `src/styles/` split, `scripts/`, `e2e/` skeleton and `e2e/content.ts`, `docs/README.md`, the `AGENTS.md` gate/traps sections, `openspec/` workflow, `fleet.toml` shape.
   - Replace: `src/config/site.{json,en.json}`, `trader.json`, `src/content/*.json`, `DESIGN.md`, components/pages/assets, `README.md`, a fresh `ROADMAP.md`/`CHANGELOG.md`.
   - Drop: `dist/`, `test-results/`, `node_modules/`, `.astro/`, `.caret/`, `.caretcms/`, `.data/`, `.env`, RO legal pages, `three`/wallet study, prototype paths, archived changes, `docs/research/*` (keep as external reference).
3. **Dependencies at `@latest` — no pins.** Regenerate `bun.lock`; never copy zeno's.
   ```bash
   bun add astro@latest @astrojs/node@latest @caretcms/core@latest zod@latest
   bun add -d @astrojs/check@latest @eslint/js@latest eslint@latest eslint-plugin-astro@latest \
     prettier@latest prettier-plugin-astro@latest typescript@latest typescript-eslint@latest \
     @playwright/test@latest @types/bun@latest agentation@latest agentation-mcp@latest
   ```
   Node floor `>=22.23.4` for Astro `7.4.2+`; Astro 7.5.1 and `@astrojs/node` 11.2.0 were current on 2026-12-12. Astro 7 uses Vite 8, the Rust compiler is the only compiler (stricter HTML/CSS), `@astrojs/db` is gone, and 7.5 makes `dist/` portable. CaretCMS is pre-1.0 with cross-package version lockstep, so `@latest` can break peers — the generated, untracked `SOURCES.md` (resolved versions + date, written by the sync script) is the tripwire, not a pin.
4. **OpenSpec from day one.** `openspec init` (2.4.0), then a first change seeding these specs: `site-configuration`, `site-shell`, `product-presentation`, `shopping-bag`, `search-discovery`, `demo-account`, `content-management`, `localization`. Do **not** carry `compliance-pages` — it encodes Romanian law. Put rules shared across stores in an OpenSpec preset (`openspec preset extract` / `preset add`); older CLIs ignore preset links, so check `openspec --version` first. Keep zeno's one-change-at-a-time rule, archive + bidirectional `CHANGELOG.md` check, and `openspec validate <name> --strict`.
5. **Agentic tooling, dev-only.** Copy `.opencode/opencode.jsonc`; keep Agentation behind `AGENTATION=1` with a port chosen per project (do not inherit zeno's 4748, picked because 4747 was taken). `agentation` 3.1.2 / `agentation-mcp` 1.3.2 were current on 2026-12-12; their license is PolyForm Shield — fine as an internal dev dep, review before redistribution. Plannotator (0.29.29 here) stays host-level. Regenerate `.agents/skills/fleet-deploy/SKILL.md` via fleet onboarding; never hand-edit it.

## Per kickstart — the loop

Run `~/src/sync-sources.sh` before scaffolding. It clones if missing, asserts `origin` is upstream, fetches, fast-forwards, and prints `CHANGED <dir>` with `git log --oneline <before>..<after>` only when HEAD moved; otherwise `unchanged <dir>`. On `CHANGED`, send **one** Inbox summary with the commit ranges; on `unchanged`, stay quiet. Do not create a recurring automation — this check runs at kickstart, by decision.

```bash
#!/usr/bin/env bash
set -euo pipefail
sync() { # dir, upstream url, branch
  local dir="$1" remote="$2" ref="$3" before after actual
  if [ -d "$dir/.git" ]; then
    actual=$(git -C "$dir" remote get-url origin)
    [ "$actual" = "$remote" ] || { echo "WRONG REMOTE $dir: $actual"; return 1; }
  else
    git clone "$remote" "$dir"
  fi
  git -C "$dir" fetch --prune origin
  before=$(git -C "$dir" rev-parse HEAD)
  git -C "$dir" merge --ff-only "origin/$ref"
  after=$(git -C "$dir" rev-parse HEAD)
  if [ "$before" != "$after" ]; then
    echo "CHANGED $dir"; git -C "$dir" log --oneline "$before..$after"
  else
    echo "unchanged $dir"
  fi
}
sync ~/src/caretcms          https://github.com/web-stacked/caretcms.git          main
sync ~/src/sterling-district https://github.com/web-stacked/sterling-district.git main
```

A dirty clone, a wrong `origin`, or a non-fast-forward fails loudly — never silently skip. Sterling is a *reference* for the content model (`src/content-schema.ts`, `data-caret` via caretize, Studio), not for hosting: it is Cloudflare/KV/R2, npm and `@caretcms/core ^0.1.2`; zeno is Node standalone, Bun and core `0.7.2`.

## Verification

From a clean tree, all exit 0:
```bash
bun run check && bun run lint && bun run format:check && bun test && bun run build
bunx playwright test
openspec validate <name> --strict
~/src/sync-sources.sh     # prints CHANGED/unchanged + commit ranges
```
Stop a daemonised dev server before e2e (`reuseExistingServer` otherwise tests dev, not the build); preview binds `::1`, so use `HOST=127.0.0.1 node ./dist/server/entry.mjs` for smoke curls.

## Failure modes

- Pulling `caretcms-fork` follows the personal fork; upstream updates stay invisible. Fresh clone + `origin` assertion in the script.
- Sterling's `.npmrc legacy-peer-deps=true` hides its core peer mismatch; don't copy its lockfile or hosting config.
- `@latest` + pre-1.0 CaretCMS can break cross-package peers; `SOURCES.md` makes the change visible.
- Agentation's port 4748 was machine-specific; each project picks its own.
- CMS exists only under `CARET_DEV=1`; production deliberately has no `/admin`.
- `src/lib/product.ts` must stay browser-safe (no `astro:content` import).
- zeno's `ROADMAP.md` milestone table and parity note are stale; copy the format, not the claims.

## Project knobs

1. Project path under `~/work/<name>`; sources always in `~/src/<upstream-name>`.
2. `src/config/site.json` — name, URL, locale, brand tokens; `fleet.toml` — slug, port, `data_paths`. Sessions are in-memory; orders JSONL is durable.
3. Agentation port and which spec set / legal pages the store needs.

## Sources

- Astro releases https://github.com/withastro/astro/releases · v7 upgrade https://docs.astro.build/en/guides/upgrade-to/v7/ · upgrade CLI https://docs.astro.build/en/upgrade-astro/ · Node adapter https://docs.astro.build/en/guides/integrations-guide/node/
- CaretCMS https://github.com/web-stacked/caretcms/releases · https://caretcms.com/docs/getting-started/ · https://caretcms.com/docs/plugin-vs-starter/
- Sterling District https://github.com/web-stacked/sterling-district · zeno's note `docs/research/2026-12-10-sterling-caretcms-store.md`
- Agentation https://github.com/benjitaylor/agentation · https://www.agentation.com/mcp
- OpenSpec https://openspec.dev/docs/presets · https://openspec.dev/docs/lifecycle-actions · https://openspec.dev/changelog/
- Plannotator https://github.com/backnotprop/plannotator/releases
