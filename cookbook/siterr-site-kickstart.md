# siterr site kickstart

`~/work/siterr` is the scaffolding source: one repo holding generic infrastructure, named templates, realm presets and the generator that composes them. A new site is **rendered** into `~/work/<name>` and then lives on its own — siterr is a source, never a runtime dependency.

This replaces the zeno store kickstart (2026-12-12): zeno becomes one template, and the per-kickstart upstream clone check becomes an upgrade-time step. Confirmed 2026-12-13: generator over ordered overlay layers, a catalogue of brand kits, and one realm wired end-to-end before the rest.

## Use when / do not use

- **Use:** a business site or small storefront that fits one of siterr's realms, wants Astro 7, inline-editable JSON content, OpenSpec and the agent loop from day one, in Romanian (English optional).
- **Do not use:** a non-Astro site; a one-page brochure with no CMS (plain Astro is cheaper); a turnkey theme — start from `~/work/siterr/astro-themes/<theme>` directly, and check its licence first.

## The scaffold repo

```
~/work/siterr/
  bin/siterr              # Bun CLI: validate | interview | plan | new | diff
  intake.schema.json      # generated from the Zod intake; editors validate intake.json
  core/                   # infrastructure layer — no visual identity
  templates/<name>/       # visual layer; template.json declares views, realms, fonts
  realms/<id>/            # domain layer; content model, pages, specs, stub content
  brands/<kit>.json       # brand catalogue: palette, fonts, logo, radius
  integrations/<id>.json  # stub catalogue: id, label, env keys, status
  demo.intake.json        # Owl Post Express — the demo render
  .demo/                  # generated demo, gitignored, never hand-edited
  astro-themes/           # third-party themes, raw material for future templates
  README.md               # the contract below, kept in sync with this recipe
```

`git init` once; `astro-themes/` is gitignored (it holds nested clones with their own `.git`). The demo is reproducible: `bun bin/siterr new --intake demo.intake.json --out .demo` must always produce a building site.

**First build (v0):** `core/` + `templates/zeno/` (home, about, contact views) + `realms/online-services/` end-to-end + the demo. The other six realms land as `realm.json` plus stub content only — data, no pages wired until the first one is proven.

## The layer contract

Layers are ordered directories copied in sequence; a later layer may add a file or replace one it declares:

| layer | owns | examples |
| --- | --- | --- |
| `core/` | infrastructure | `astro.config.mjs`, `tsconfig.json`, eslint/prettier/playwright config, `src/lib/*` (locale, routes, content, http, metadata), shell layout, token contract in `src/styles/`, `scripts/parity.ts`, `e2e/` skeleton, `.opencode/opencode.jsonc`, AGENTS gate section, OpenSpec base specs |
| `templates/<name>/` | visual | layouts, components, `views` (home, about, services, listing, contact…), `template.json` (name, version, supported realms, views, font deps) |
| `realms/<id>/` | domain | content schemas (Zod), page manifest (view + per-locale slug), spec set, intake defaults, brand default, stub content |
| `brands/`, `integrations/` | catalogue data | one JSON per entry; never code |

Rules that keep composition honest:

1. **A file owned by two layers is an error**, not a silent override. Replacing a file requires an explicit `replaces: <layer>` in that layer's manifest.
2. **Pages are data.** A realm declares `pages: [{ view, slug: { ro, en }, content }]`; the template declares which views it implements. The generator writes one dispatch route per locale tree (`src/pages/[...slug].astro`, `src/pages/<locale>/[...slug].astro`) that resolves manifest entry → view + content. Route inventory (`src/lib/routes.ts`, footer, sitemap, tests) is rendered from the same manifest.
3. **Tokens are the styling contract.** Templates consume CSS custom properties; brands set their values. A template never hardcodes a brand colour.
4. **Bindings must match schemas.** Every `data-caret` field in a template view must exist in the realm schema for that view — `scripts/parity.ts` fails the build otherwise (generalised from zeno).
5. **`src/site/` is the escape hatch.** Hand-written pages and one-off components live there, are owned by the site, and are listed in `render.json` so upgrades never touch them.

Each generated site carries `render.json`: intake hash, layer versions, file hashes. `bun bin/siterr diff <site>` re-renders into a temp dir and shows `git diff --no-index` — upgrade review, never an auto-merge.

## The intake

The intake is authored next to the site and copied in as `siterr.intake.json`, so the site stays reproducible. `name`, `domain`, `realm` and `template` are the only required fields.

| field | required | default | lands in |
| --- | --- | --- | --- |
| `name` | yes | — | `site.json` name, title template, footer, structured data |
| `domain` | yes | — | `site.url`, canonical, sitemap, robots |
| `realm` | yes | — | realm layer: content model, pages, specs, stub content |
| `template` | yes | `zeno` | template layer: views and components |
| `locales` | no | `["ro"]` | Astro i18n config, locale lib, dispatch routes; `en` is the only other supported value today, multi-select by construction |
| `brandKit` | no | realm default | `brands/<kit>.json` → `src/config/brand.json` + `src/styles/brand.css` |
| `brandOverrides` | no | — | deep-merged over the kit (palette keys, logo path, font families) |
| `contact.email` | no | — | contact page, footer, structured data; required when `contact-form` is selected |
| `contact.phone`, `contact.address` | no | — | contact page, footer, local-business structured data |
| `trader` | no | — | Romanian legal pages only (`company`, `cui`, `reg`, `address`); omit for realms without a legal set |
| `integrations` | no | `[]` | ids from `integrations/`; writes `docs/integrations.md` rows and `.env.example` keys, no code |
| `deploy` | no | `static` | `static` or `node` (adds `@astrojs/node` standalone + `fleet.toml`) |
| `notes` | no | — | site `README.md` |

**The interaction:** an agent asks these fields in conversation and writes `siterr.intake.json` — that is the structured interview. `bun bin/siterr interview` prints the same questions for a human and emits JSON. No wizard library: intake validation is Zod, prompts use `node:readline/promises`.

### Realms

| realm | v0 pages | specs beyond base | HP stub business |
| --- | --- | --- | --- |
| `real-estate` | home, listings, listing detail, about, contact | `property-listings` | Grimmauld Place Realty |
| `dental` | home, services, service detail, about, contact | `service-catalog`, `appointment-request` | Pomfrey's Practice |
| `marketing` | home, services, work, about, contact | `service-catalog`, `case-studies` | Weasley's Wizarding Campaigns |
| `online-services` | home, services, pricing, about, contact | `service-catalog`, `pricing` | Owl Post Express |
| `handyman` | home, services, service-area, about, contact | `service-catalog`, `service-area` | Reparo Repairs |
| `beauty` | home, services, price-list, about, contact | `service-catalog`, `price-list` | Sleekeazy's Salon |
| `barber` | home, services, price-list, about, contact | `service-catalog`, `price-list` | Gamp's Barbers |

Base specs for every realm: `site-configuration`, `site-shell`, `localization`, `content-management`. Commerce (bag, orders, checkout) is not a core capability — it stays in zeno until a realm needs it, then it becomes a realm capability sourced from zeno's `src/lib/{bag,orders}.ts`. At v0 only `online-services` is wired end-to-end; the six others are `realm.json` + stub content until one realm has proven the layer contract.

**Stub content** is one invented business per realm in the Harry Potter universe, minimal by design: the shared surfaces (chrome, home, about, contact) plus two or three collection entries, in Romanian with English mirror where `en` is selected. Names, copy and images are placeholders with IP baggage — replace before any deployment. Images are the realm's few local files under `src/assets/`, not a stock library.

## Per site — the loop

1. **Update the scaffold.** `git -C ~/work/siterr pull`. The old `~/src/sync-sources.sh` is no longer part of a kickstart; `~/src/{caretcms,sterling-district}` are consulted at upgrade time only.
2. **Write the intake** next to where the site will be: `~/work/<name>.intake.json`; it is copied into the site as `siterr.intake.json`.
3. **Plan, then render.** `bun bin/siterr plan --intake <file>` prints resolved layers, files added/replaced/dropped and no writes; `bun bin/siterr new --intake <file> --out ~/work/<name>` refuses a non-empty target.
4. **Install and gate.**
   ```bash
   cd ~/work/<name>
   bun install
   bun run check && bun run lint && bun run format:check && bun run parity && bun test && bun run build
   ```
5. **Seed the change.** `openspec init` (2.4.1), base + realm specs, then one first change for the site's real content; `openspec validate <name> --strict`.

## Verification

From `~/work/siterr`, all exit 0:

```bash
bun bin/siterr validate demo.intake.json      # schema, realm/template/brand/integration ids exist
bun test                                      # goldens: same intake twice = identical tree,
                                             # two realms = no cross-layer leakage, collisions fail
bun bin/siterr new --intake demo.intake.json --out .demo
cd .demo && bun install && bun run check && bun run lint && bun test && bun run build && bunx playwright test
```

Evidence for a generated site: `render.json` present and matching `.demo`; `git -C ~/work/siterr status --porcelain` empty after the render (nothing written outside `.demo`); both locales render their manifest pages; `/admin` resolves in dev while the dispatch route exists; a `data-caret` field removed from a schema fails `parity`.

## Failure modes

- **Two layers own one file** and the later copy silently wins — the collision check above exists for this.
- **`@caretcms/*` move in lockstep** and are pre-1.0: `@latest` can break peers. `bun.lock` + `render.json` are the tripwire, never a pin carried from another site.
- **Static is the default**, so CMS edits are local drafts published by commit + rebuild. Do not promise live editing; `deploy: "node"` plus persistent storage and auth is the upgrade (CaretCMS deployment docs).
- **A catch-all dispatch route can overlap `/admin`** — assert the admin login resolves in dev before trusting the site.
- **Entry fallback is not page fallback**: a missing `en` entry must fall back to `ro` *and* stop advertising the translation in hreflang and the language switch.
- **The zeno design assumes one product.** Sections that cannot serve a services or listing page are dropped at extraction, not bent; `parity` catches the bindings left behind.
- **HP stubs are placeholders**, in name and licence terms; a site that ships them unchanged is wrong.
- **`astro-themes/` licences differ** (Astro-Rocket is MIT; marby ships its own LICENSE) — extracting a design is not copying its code.
- **`~/work/zeno-store/` is not a convention source** any more. Its `caretcms-fork` also has a personal `origin`; do not pull it.

## Project knobs

1. Realm, template and brand kit — the three ids in the intake.
2. `locales` (`["ro"]` or `["ro","en"]`) and the per-locale slugs in the realm manifest.
3. `deploy` — `static` or `node` + `fleet.toml` (slug, port, `data_paths`), and which integration stubs are selected.

## Stack

Verified on this machine 2026-12-13:

- **Astro 7.5.1** with `@astrojs/node` 11.2.0 only when `deploy: "node"`; Node ≥ 22.23.4 (Astro's `engines`). Static output by default, `output: 'server'` per site.
- **`@caretcms/core` 0.7.2** (peer `astro ^6 || ^7`) behind `CARET_DEV=1`; `@caretcms/zod` 0.6.0 (peer `zod ^4`) derives Studio schemas from the content Zod schemas so a field is declared once.
- **Zod 4.6.7** for intake and content schemas; **Bun 1.4.5** runs the generator, scripts and `bun test`; **TypeScript 5.9** (7.0.2 exists — verify `astro check` against it before switching).
- **Content:** one JSON file per entry per locale under `src/content/<collection>/`, `glob()` loader, id `<locale>/<slug>`, schema from the realm layer.
- **i18n:** Astro's built-in routing, `prefixDefaultLocale: false`, `fallback: { en: 'ro' }` with `fallbackType: 'rewrite'`, plus the content-level entry fallback.
- **CSS:** plain CSS with the token contract, no Tailwind (zeno precedent; templates bring their own CSS but consume tokens).
- **Specs/AI:** OpenSpec 2.4.1 per site, realm spec sets, shared rules as a preset; Agentation dev-only behind `AGENTATION=1`; Plannotator host-level.
- **Generator:** Bun + Node builtins + Zod, no other dependency; goldens in `bun test`, e2e in the rendered demo.

**Alternatives considered.** A runtime-swappable single app (realm and template chosen by config) is cheaper to maintain but the template cannot own markup and every site shares one deploy — rejected. A Bun workspace monorepo of `packages/core` + `apps/*` shares code live but couples deploys and blurs each site's provenance — rejected. Generator over ordered overlays keeps every site standalone and handoff-able, which is the point of a scaffold.

## Sources

- Astro releases https://github.com/withastro/astro/releases · i18n routing https://docs.astro.build/en/guides/internationalization/ · Node adapter https://docs.astro.build/en/guides/integrations-guide/node/
- CaretCMS quickstart https://caretcms.com/docs/getting-started/ · schemas https://caretcms.com/docs/schemas/ · static delivery https://caretcms.com/docs/static-delivery/ · deployment https://caretcms.com/docs/deployment/
- Component-registry precedent for `template.json`: `~/work/siterr/astro-themes/Astro-Rocket/component-registry.json` (+ `.schema.json`)
- Zeno as template and commerce source: `~/work/zeno-store/zeno-astro-caret`, its note `docs/research/2026-12-10-sterling-caretcms-store.md`
- OpenSpec presets https://openspec.dev/docs/presets · changelog https://openspec.dev/changelog/
