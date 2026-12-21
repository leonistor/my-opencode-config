# bun-development skill drift (2026-12-21)

**Status:** File fix applied 2026-12-21 07:25; durable asm fix applied and verified 2026-12-21 07:32. Root cause confirmed in "Root cause" below.
**Scope:** global OpenCode config (`~/.agents/skills`), not a siterr project-local skill.

## Question

Does the local `bun-development` skill need an update?

## Finding

Yes, the **installed** copy is stale. There is no project-local copy in siterr
(`.opencode/skills/` does not exist there); by project convention skills stay
global and are never vendored into the repo. Two global copies exist:

| Path | Size (`SKILL.md` / guide) | Mtime | Content |
| --- | --- | --- | --- |
| `~/.agents/skills/bun-development/` | 1.2 KB / 15 KB | 2026-12-21 07:14 | Pre-1.5: no "Bun 1.5 at a glance", no `bun check`/`lint`/`fmt`/`--no-script`, no workspaces/catalogs section |
| `~/.agents/skills-available/bun-development/` | 2.5 KB / 35 KB | 2026-12-20 19:00 | Bun 1.5 refresh: built-in toolchain, workspaces/catalogs, expanded APIs, 1.5 breaking defaults |

`bun --version` on this machine is **1.5.0**, so the `skills-available` copy is
the correct target. `diff -rq` reports both `SKILL.md` and
`references/detailed-guide.md` as differing.

## Root cause (confirmed 2026-12-21 07:30)

The command was `asm update`. The active lock
`~/.config/agent-skill-manager/.skill-lock.json` registers `bun-development`
as `github:sickn33/antigravity-awesome-skills` → `skills/bun-development`,
commit `b73b14e`, `installedAt` 2026-12-21T05:14:00Z (07:14 EET) — exactly the
window the stale copy appeared. Upstream's latest commit `0073bb0` still ships
the pre-1.5 skill (no "Bun 1.5 at a glance", no `bun check`/`lint`/`fmt`, no
workspaces/catalogs), and `asm outdated` still reports `b73b14e → 0073bb0` as
outdated. The 07:25 `cp` fix is therefore **temporary**: the next `asm update`
writes the stale upstream content back over it.

The other candidates from that window (`ast-grep`, `shadcn`) also differ from
`skills-available`, but in the *opposite* direction — the `skills-available`
copies are older than the asm-managed installs. They need no action.

The `oh-my-opencode-slim.json` preset change (`opencode-go` → `go-peak`, with a
`.bak`) and the Plannotator block in `AGENTS.md` are separate, unrelated
writers in the same window; neither touches skills.

## Fix (reversible; applied 2026-12-21 07:25)

```bash
cp ~/.agents/skills-available/bun-development/SKILL.md \
   ~/.agents/skills/bun-development/SKILL.md
cp ~/.agents/skills-available/bun-development/references/detailed-guide.md \
   ~/.agents/skills/bun-development/references/detailed-guide.md
```

Verify: `diff -rq ~/.agents/skills/bun-development ~/.agents/skills-available/bun-development`
is empty, and the installed `SKILL.md` contains "Bun 1.5 at a glance".

Undo: re-copy the two files from `~/.agents/skills.backup-20261113/` (pre-1.5
content), or restore from a time machine/other backup.

Verification after apply: `diff -rq` between the two dirs is empty (both files
identical), sizes are 2515 B / 35283 B, and `SKILL.md` line 17 reads
"## Bun 1.5 at a glance". No repo files, other skills or config files changed.

## Durable fix (applied 2026-12-21 07:32)

Re-registered the installed skill from the curated local source:

```bash
asm install ~/.agents/skills-available/bun-development -p agents -s global --force --yes
```

The lock entry at `~/.config/agent-skill-manager/.skill-lock.json` now reads
`source: local:/Users/leo/.agents/skills-available/bun-development`,
`sourceType: local`, `commitHash: unknown`. asm 2.23.0 treats local skills as
non-updatable: `asm outdated` reports `untracked` (no remote to compare), and
`asm update bun-development --yes` returns an empty result set — so no future
`asm update` can overwrite the 1.5 files from the stale GitHub source.

Verified: `diff -rq` between the two dirs is empty, `SKILL.md` still has
"Bun 1.5 at a glance" at line 17, and `asm outdated --json` no longer lists the
skill as outdated. No repo files, other skills or config files changed.

Undo: restore the upstream tracking entry with
`asm install github:sickn33/antigravity-awesome-skills --path skills/bun-development -p agents -s global --force --yes`,
then re-copy the 1.5 files from `skills-available` if the stale upstream content
returns. (`.skill-lock.json.bak-pre-fix` is from November and does not hold the
07:14 entry — the `b73b14e` / `skills/bun-development` values are recorded in
"Root cause" above.)

## Follow-up

Edits to `~/.agents/skills-available/bun-development` do **not** propagate
automatically — a local asm install copies rather than symlinks. Re-run the
install command above after changing the curated skill. (A symlink via
`asm link` would remove that step but also remove asm's tracking entirely.)

The `go-peak` preset change is a separate, unrelated config decision and should
not be folded into this fix.
