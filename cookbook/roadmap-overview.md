# Roadmap overview — milestones, dependencies and a diagram

## Use when / do not use

- **Use** when someone asks where a project stands — an overview of milestones,
  dependencies and what is next — on a repo whose state lives in generated
  `STATUS.md` plus hand-written `ROADMAP.md` (the split from
  [`openspec-roadmap-sync.md`](openspec-roadmap-sync.md)) and whose milestone
  contract is in a brief or design doc. The output is a short read-only page
  with one Mermaid dependency diagram, presented for review — not a file the
  project keeps.
- **Do not use** for the archive-time update of the seal and `STATUS.md`
  (`openspec-roadmap-sync.md`); for a full handover document
  (`project-specs.md`); for a single change's tasks (`openspec status
  --change`); or for a code architecture diagram from source (`diagrams.md` +
  ArchiLens). This does not replace the sources it reads.

## What the siterr run showed (2026-12-21)

The prompt *"give me an overview of the roadmap, with dependencies and
milestones. add a diagram?"* produced a good answer because it joined three
kinds of truth, not one file:

- `STATUS.md` — generated: state word (`ready-to-open`), 13 specs / 88
  requirements, 48 shipped archives, validation result. Never hand-edited.
- `ROADMAP.md` — hand-written: the `roadmap_through:` seal, `## Next`,
  `## Refused`.
- `BRIEF.md` `### Milestones` — the original milestone contract (M0–M5 and
  exit criteria). It is a contract, not current status: its M2/M3 prose still
  named `arcline` after the realm had been re-paired to `kilnfield`, while
  `ROADMAP.md` recorded the re-pair. `STATUS.md`/`ROADMAP.md` win.

It still ran too long by restating shipped work that `STATUS.md` already owns
and closing with a "reading the graph" paragraph that repeated the diagram.

## The compact shape

Target one short page (~35 lines without the diagram) at four parts:

1. **Snapshot** — one line: seal date, state word, counts, validation. This is
   the only place those numbers repeat.
2. **Milestones** — one row per contract milestone: status and one line of
   what it delivered or what remains. Collapse done milestones; no feature
   inventory, no archive list, no dates unless the date is the fact that
   matters.
3. **Next** — ordered items from `ROADMAP.md` `## Next`, one line each with
   the blocker in parentheses only where stated. Owner-gated and coming-soon
   items get at most one line; `## Refused` gets one line.
4. **Dependencies** — one ` ```mermaid ` `flowchart TD` with two subgraphs:
   the shipped chain collapsed to milestone/decision nodes, and the open work.
   Solid edges only for stated blockers; dashed edges for owner gates and
   optional paths. ≤ 12–15 nodes; labels are milestone ids or change names,
   not sentences. Add at most one reading sentence, and only if a non-obvious
   branch needs it.

## One-time setup

- Nothing to install. Needs an existing `STATUS.md` + `ROADMAP.md` split (see
  [`openspec-roadmap-sync.md`](openspec-roadmap-sync.md)) and a locatable
  milestone contract in the brief or design doc.
- Mermaid rendering follows [`diagrams.md`](diagrams.md): an inline
  ` ```mermaid ` fence. `mmdc` is optional for a local syntax check; the
  Plannotator view is the render check when no CLI is installed.
- Review surface: write to a temp markdown file (e.g.
  `<tmp>/roadmap-overview.md`) and open it with the `plannotator` tool
  (`action: annotate`) or `/plannotator-annotate <file>`. Commit only if the
  owner asks for a repo doc.

## Per session or per run

Fill these knobs, then run once per question:

- Paths and status command — for siterr: `STATUS.md` via `bun run status`,
  `ROADMAP.md`, `BRIEF.md` `## MVP and roadmap` → `### Milestones`.
- Seal semantics — archive-folder name equality or date prefix; the
  freshness check uses the repo's kind.
- Output destination — temp file + Plannotator annotate by default; a tracked
  doc only on request.
- Budget — ~35 lines, 12–15 diagram nodes, one reading sentence.

## The loop

1. Read the three sources above only. Do not read every spec or archive.
2. Check freshness: compare `roadmap_through:` with the newest archive folder,
   or run the status generator and use its exit code (`1` = roadmap stale).
   If stale, say **roadmap stale** in the snapshot line; never hand-edit
   `STATUS.md` or `ROADMAP.md`.
3. Map each milestone in the contract to done / active-pair complete / open,
   backed by the shipped index and `ROADMAP.md` bullets. Mark done only when a
   shipped change or roadmap note supports it; where contract prose is stale,
   the roadmap decision wins.
4. Take `## Next` in roadmap order. Put a blocker in parentheses only when
   `ROADMAP.md` (or the change proposal) states it; ordering alone is
   priority, not a dependency. Do not invent arrows.
5. Draw the Mermaid graph: shipped chain collapsed (milestones and the one or
   two decisions/artefacts that gate open work), open work with milestone ids
   or change names, solid blockers, dashed owner-gated/optional edges. Keep it
   within the node budget; drop shipped middle steps rather than adding nodes.
6. Write the page to the temp file. Open it in Plannotator, check the fence
   renders as a picture (source ↔ rendered toggle), fix any fence that stays
   code, then reply with the opened link only — do not duplicate the overview
   in chat.
7. This pass is read-only: no edits to `ROADMAP.md`, `STATUS.md`, or commits.

## Verification

- Snapshot line matches `STATUS.md` / generator: state word, counts, seal
  date. The seal is not behind the newest archive, or the staleness is
  reported.
- Every milestone status and `Next` item traces to the three sources; every
  arrow is a stated dependency, never an inferred sequence.
- The diagram renders in Plannotator (or `mmdc` if installed); node count is
  within budget; labels are short.
- Length is within budget, no shipped archive list, no paragraph restating the
  diagram.
- Sources are untouched (`git status` clean apart from pre-existing work).

## Failure modes

- **Restating `STATUS.md`** — duplicating shipped changes and counts makes the
  overview longer than its source. Keep only shipped facts that gate open
  work; the file is the reference.
- **Stale milestone contract** — `BRIEF.md` prose can name retired mappings or
  old pairings long after decisions changed. Derive status from
  `STATUS.md`/`ROADMAP.md`, and cite the change decision if they disagree.
- **Invented dependencies** — arrows from "this comes first" in the Next list
  are guesses. Use an arrow only when a file says one item blocks another;
  otherwise keep the Next order.
- **Stale seal** — presenting a roadmap that is behind the newest archive as
  current. Report **roadmap stale** in the snapshot line; do not fix it here.
- **Node soup** — drawing every shipped change and archive produces an
  unreadable graph. Collapse the shipped chain to milestones and decisions.
- **Unrendered fence** — a fence left as code in Plannotator is a syntax error,
  not a renderer problem; fix it before linking. No `mmdc` locally is not
  permission to skip the render check.
- **Reading-note bloat** — a paragraph that re-explains the diagram. Keep at
  most one sentence; delete the rest.
- **Editing the sources** — the overview is read-only; if a source looks
  wrong, say so in one line instead of changing it.

## Project knobs

- Status command and file paths (`bun run status` → `STATUS.md`; here
  `ROADMAP.md`; milestone contract section in `BRIEF.md`).
- Seal kind and freshness check.
- Output destination and review surface (temp + Plannotator by default).
- Budget (lines, graph nodes, reading sentences) — tighten for "just the
  picture", loosen only when asked.
