# Project skills — installing a stack skill outside the global inventory

## Use when

A project needs a skill that is not in the global inventory — Astro, shadcn, uv,
ast-grep, Playwright-style browsing, a research pack — and the session is asking
for guidance the repository does not carry.

## Do not use when

- The skill is workflow, not stack: `openspec*`, `plannotator*`, `grill-me`,
  `grill-with-change`, `ctx`, `open-pencil`, `servers`, `web-capture`,
  `adversarial-docs-review`, `openspec-roadmap-sync`. Those stay global, because
  the agent must recognise them in any repository.
- A subagent already owns the capability (`@designer` for polish, `@fixer` for
  edits, `@explorer` for recon). A skill is knowledge; a subagent is a lane.

## Why the split exists

Measured on 2026-11-28: 52 skills across three roots (`~/.agents/skills`,
`~/.config/opencode/skills`, omo-slim's bundled `src/skills`) were injected into
every session's system prompt — about 18.2k characters, ≈4.5k tokens per session.
Over the previous 31 days and 473 sessions there were 9 `skill` calls, all
`openspec-*`. The descriptors were paying rent; the bodies were not.

So the stack-specific half moved to `~/.agents/skills-available/`, a sibling of
the scanned root. OpenCode scans `~/.agents/skills` exactly; the sibling is never
read, so its skills cost nothing.

## One-time setup (done)

- `~/.agents/skills-available/` holds the unloaded skills.
- `~/.agents/skills-available/INDEX.md` is the catalog: one row per skill, what it
  is for, and where it installs.
- `AGENTS.md` → "Skills - Knowledge Injection" points here for anything missing.
- `~/.agents/.skill-lock.json` tracks only the GitHub-sourced `openspec` skills,
  which stayed global. Moving anything else does not disturb it.

## Per project

```bash
cd /path/to/project
mkdir -p .opencode/skills
cp -R ~/.agents/skills-available/<name> .opencode/skills/
git add .opencode/skills/<name> && git commit -m "chore: add <name> skill"
```

The skill is available to that project from the next session. It travels with the
repository, so a teammate or CI gets the same guidance.

## Verification

1. Start a session in the project; the skill's name appears in the available-skills
   list, and `skill` with that id resolves.
2. `git status` is clean and `git ls-files .opencode/skills` shows the new directory.
3. The global inventory is unchanged: `ls ~/.agents/skills` does not contain it.

## Failure modes

- **Copied into `~/.config/opencode/skills` or `~/.agents/skills`.** The inflation
  comes straight back for every project. Install into the project, not the config.
- **`mv` instead of `cp -R`.** The catalog loses the skill and the next project has
  to re-download it.
- **Symlinked from the catalog.** Works on this machine, breaks on a clone or a
  container.
- **`.opencode/skills` gitignored in the project.** The skill silently disappears
  for everyone else; check `git check-ignore -v .opencode/skills/<name>` if unsure.
- **A stale INDEX row.** The table is generated, not hand-maintained; regenerate it
  and review the diff instead of editing rows.

## Keeping the catalog honest

After adding or removing a directory under `~/.agents/skills-available/`:

```bash
python3 - <<'PY'
import os, re
root = os.path.expanduser('~/.agents/skills-available')
for d in sorted(os.listdir(root)):
    f = os.path.join(root, d, 'SKILL.md')
    if not os.path.exists(f):
        continue
    s = open(f).read()
    m = re.search(r'^---\n(.*?)\n---', s, re.S)
    fm = m.group(1) if m else ''
    desc = re.search(r'^description:\s*(.*?)(?=\n[a-z_]+:|\Z)', fm, re.M | re.S)
    first = ' '.join((desc.group(1) if desc else '').split()).strip('"')
    first = re.split(r'(?<=[.!?])\s+', first)[0][:180]
    print(f'| `{d}` | {first} | `<project>/.opencode/skills/{d}` |')
PY
```

Paste the rows into `INDEX.md`, keeping the table header and the closing note.

## Adding a new available skill

Install it under `~/.agents/skills/` first so it can be tested in a real session,
then move it into `skills-available/`, regenerate the INDEX, and leave a note in
`RESOURCES.md` if it came from outside. A skill that turns out to be needed by
every project belongs back in `~/.agents/skills` — and then its row leaves the
catalog.

## Project knobs

Two, both about placement: which skill the project needs, and whether the project
commits `.opencode/skills` (it should).
