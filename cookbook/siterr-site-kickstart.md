# siterr site kickstart

`~/work/siterr` is the scaffolding source: generic infrastructure, one token-only template so far,
realm presets and a generator. A new site is **rendered** into `~/work/sites/<slug>` and then lives on
its own — siterr is a source, never a runtime dependency.

This replaces the zeno store kickstart (2026-12-12). Confirmed 2026-12-13: generator over ordered
overlay layers, a catalogue of brand kits, and real-estate as the first wired realm. CaretCMS, design
extraction and per-site OpenSpec are later milestones; this procedure stops at a building site.

## Use when / do not use

- **Use:** a business site or small storefront that fits one of siterr's realms, wants Astro 7, JSON
  content, Romanian (English optional) and a clear handoff, and starts from the token-only `plain`
  template while a design is still being chosen.
- **Do not use:** a non-Astro site; a one-page brochure with no CMS (plain Astro is cheaper); a
  finished design — extract or commission a template first (`BRIEF.md` § Templates and realms).

## The scaffold repo

```
~/work/siterr/
  bin/siterr              # Bun CLI: validate | plan | new | diff | detach | interview
  core/                   # infrastructure: Astro config, routes, layout, tokens, parity, tests
  templates/plain/        # token-only views for real-estate (more templates later)
  realms/real-estate/     # the wired realm: schema, pages, 30 sample listings, labels
  realms/<nine others>/   # realm.json + one stub business each, data only
  brands/                 # brand kits: palette, fonts, radius, measure
  integrations/           # stub catalogue: id, label, env keys, status
  demo.intake.json        # the in-repo demo intake
  .demo/                  # generated demo, gitignored, never hand-edited
  astro-themes/           # third-party themes, reference material (gitignored)
```

## The layer contract

Layers are ordered directories copied in sequence; a later layer may add a file or replace one it
declares in its manifest's `replaces` array:

| layer | owns | examples |
| --- | --- | --- |
| `core/` | infrastructure | `astro.config.mjs`, `tsconfig.json`, `src/layouts/Base.astro`, the two dispatch routes, `src/content.config.ts`, `scripts/parity.ts`, `tests/`, token contract |
| `templates/<name>/` | visual | `template.json` (views, realms, fonts), `src/views/*.astro`, template CSS |
| `realms/<id>/` | domain | `realm.json` (pages, defaults, brand), `src/realm/{content,presentation}.ts`, `src/content/**`, specs |
| `brands/`, `integrations/` | catalogue data | one JSON per entry; never code |

Rules that keep composition honest:

1. **A file owned by two layers fails the render** unless the later layer lists that path in
   `replaces`. All collisions are reported at once.
2. **Pages are data.** A realm page entry names a `view` and a per-locale `slug`; a detail page names
   its `collection`, an index page its `list`. The generator writes `src/generated/pages.json`, and
   routes, navigation and the sitemap read it.
3. **Tokens are the styling contract.** Templates use `var(--token)`; brands set token values. A
   brand key outside `core/tokens.json` fails validation.
4. **Bindings must match schemas.** View fields are literal `data-caret="path"` attributes (dotted for
   nested fields). `bun run parity` fails when a binding is not in the realm schema.
5. **`src/site/` is the escape hatch** — hand-written pages, listed in `render.json`, never touched by
   an upgrade.

The render writes `render.json` with the generator version, the siterr revision (or `null` + dirty),
a digest per layer/file and the intake hash. Two renders of one intake from one source are identical.

## The intake

Authored at `~/work/sites/<slug>.intake.json`, copied in as `siterr.intake.json`, which is the
canonical input for `diff`. Required: `name`, `domain`, `realm`, `template`. Optional with defaults:

| field | default | lands in |
| --- | --- | --- |
| `slug` | derived from `name` | output directory, `render.json` |
| `locales` | `["ro"]` | Astro i18n, generated site, routes; `ro` is always the default locale |
| `brandKit` | realm default | `src/styles/brand.css` |
| `brandOverrides` | — | merged over the kit (unknown token fails) |
| `contact` | — | footer, contact page, structured data later |
| `trader` | — | Romanian legal pages, only where the realm declares them |
| `integrations` | `[]` | `docs/integrations.md` rows and `.env.example` keys, no code |
| `deploy` | `static` | `static` now; `node` is a later milestone |
| `notes` | — | site `README.md` |

The interaction is a conversation: an agent asks these fields and writes the JSON; `bun bin/siterr
interview` prints the same questions for a human.

## Realms

Ten realms: `real-estate` is wired end to end; `dental`, `marketing`, `online-services`, `handyman`,
`beauty`, `barber`, `fitness`, `it-security`, `restaurant` are data-only stubs until a template
implements their views. Do not render an unwired realm — `plan` will fail at view support, by design.

## Per site — the loop

1. **Update the scaffold.** `git -C ~/work/siterr pull`; `bun install` there if `bun.lock` changed.
2. **Write the intake** at `~/work/sites/<slug>.intake.json`.
3. **Validate, then look before writing:**
   ```bash
   bun bin/siterr validate ~/work/sites/<slug>.intake.json
   bun bin/siterr plan ~/work/sites/<slug>.intake.json    # no writes; prints the resolved path
   ```
4. **Render** (default target `~/work/sites/<slug>`, or `--out`):
   ```bash
   bun bin/siterr new ~/work/sites/<slug>.intake.json
   ```
5. **Install and gate** inside the site:
   ```bash
   cd ~/work/sites/<slug>
   bun install
   bun run check && bun run lint && bun run format:check && bun run parity && bun run build && bun run test
   ```
6. **Make it the client's site.** Replace stub content, self-host the photos, replace the sample
   domain, and check the `ro`/`en` switch on a page that has no translation (it must not appear).
7. **CaretCMS** is M1: `/admin`, Studio and `data-caret` editing are not part of this render yet.
   **Per-site OpenSpec** seeding is M5. Say so instead of improvising.

## Verification

From `~/work/siterr`, all exit 0:

```bash
bun run test                                       # generator goldens and fixtures
bun bin/siterr validate demo.intake.json
bun bin/siterr new demo.intake.json --out .demo
cd .demo && bun install && bun run check && bun run lint && bun run format:check && bun run parity && bun run build && bun run test
```

Evidence for a generated site: `render.json` present; agreement between the site's file hashes and a
fresh `diff`; 30 listing routes; the `en` fallback page renders Romanian content with no English
alternate and no language switch; `git status` in siterr is clean after a render.

Detaching: `bun bin/siterr detach <site>` keeps `render.json` provenance, rewrites the AGENTS upgrade
block and makes `diff` refuse. It is one-way by workflow; there is no reattach.

## Failure modes

- **Two layers own one file** and the later wins silently — impossible now: the render fails listing
  every collision unless it is declared in `replaces`.
- **A render that dies mid-copy leaves a half site** — impossible by design: validate, write to a
  sibling temp directory, publish by rename.
- **`@caretcms/*` are pre-1.0** and move in lockstep; `bun.lock` and `render.json` are the tripwire.
  The Sterling District clone pins 0.1.x — a pattern, never a version to copy.
- **A catch-all route can overlap `/admin`** once CaretCMS lands; the reserved-prefix guard already
  rejects an `admin` slug, and M1 must assert the login resolves.
- **Entry fallback is not page fallback**: a missing translation renders the Romanian entry at the
  prefixed URL and stops advertising the alternate and the switch.
- **The sample listings are real-shaped**: remote photos, provenance fields that must not render,
  absent detail fields that must not become zero, studios and basements. A deployed site self-hosts
  its photos.
- **HP stubs are placeholders** in name and licence terms; a site that ships them unchanged is wrong.
- **`astro-themes/` licences differ** (all MIT today, per-file copyright differs) and the directory is
  gitignored; extracting a design is not copying its code.

## Project knobs

1. Realm, template and brand kit — the three ids in the intake.
2. `locales` (`["ro"]` or `["ro","en"]`) and the per-locale page slugs in the realm manifest.
3. `deploy` and which integration stubs are selected — stubs only in this milestone.

## Stack

Astro 7.5.1, Zod 4.6.7, Bun 1.4.5, TypeScript 5.9, Biome 2.6 (lint and format), OpenSpec 2.4.1.
Static output; plain CSS with a token contract; content as one JSON per entry per locale. CaretCMS
0.7.2 arrives with M1 behind `CARET_DEV=1`.

## Sources

- Astro i18n <https://docs.astro.build/en/guides/internationalization/> · content collections
  <https://docs.astro.build/en/guides/content-collections/> · Node adapter
  <https://docs.astro.build/en/guides/integrations-guide/node/>
- CaretCMS quickstart <https://caretcms.com/docs/getting-started/> · schemas
  <https://caretcms.com/docs/schemas/> · static delivery <https://caretcms.com/docs/static-delivery/>
- The reasoning, realm table, theme mapping and inspiration sources live in
  `~/work/siterr/BRIEF.md`.
