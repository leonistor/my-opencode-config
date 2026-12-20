# Project specs — implementation-independent handover document

## Use when / do not use

- **Use** when a project needs a functional description another developer or
  sysadmin can rebuild from scratch without the repository — a handover
  package, an outsourced rebuild, onboarding, or an architecture overview for
  review. The deliverable is `<project>-project-specs/` containing
  `<PROJECT>-PROJECT-SPECS.md` and `images/`, so the folder can be zipped and
  handed over as-is.
- **Do not use** for an OpenSpec change or an in-repo API reference — those
  name real files, types and behavior and belong in `openspec/`; for a refactor
  plan (`plan` mode); for a README (write it directly); or when the reader will
  maintain this exact codebase, where implementation detail is useful rather
  than forbidden. The point here is the opposite: describe what the system does
  and the rules it follows, not how this repo implements it.

## What the three runs showed (2026-12-19)

`servers`, `argus-forge` and `siterr` each got a `*-PROJECT-SPECS.md` from the
same prompt, then diverged on the follow-ups:

- The initial ask: functional aspects only, features grouped logically in
  bullets and short paragraphs, **no diagrams**, glossary, roadmap and ideas;
  aimed at an experienced developer (or sysadmin/developer) rebuilding from
  scratch.
- `argus-forge` reversed the diagram rule ("changed my mind: include diagrams at
  will") and asked for 3 representative examples with data schemas, screenshots
  allowed, a dedicated folder with its images, and an `oracle` review.
- `servers` added a second, owner-facing document (`SERVERS-LEO.md`) answering
  the developer's "what are you doing with this project, which hosts, secured
  and backed up how, what does the end user get" questions.
- All three presented the doc in Plannotator for annotation, then closed with
  "reference this in README, commit" once the owner was satisfied.

The package shape that worked: `argus-forge-project-specs/ARGUS-FORGE-PROJECT-SPECS.md`
with `images/` (four diagram pairs, embedded as PNGs through relative links)
and `siterr/SITERR-PROJECT-SPECS/SITERR-PROJECT-SPECS.md` with `images/` (three
example screenshots). Decide diagrams, images, audience and review path
**before** drafting: the two mid-run reversals above are the rework this recipe
avoids.

## One-time setup

Nothing to install. The pieces it relies on:

- **Folder layout** — `<project>-project-specs/` contains the markdown and
  `images/`. All image links stay relative (`images/<name>.png`), with no paths
  outside the folder, so a zip is self-contained.
- **Diagrams** — Mermaid source in fences per `cookbook/diagrams.md` when the
  reader renders markdown; when the package must stand alone, export each
  diagram to `images/<NN-name>.svg` + `.png` (the argus run shipped both and
  embedded the PNG) and keep the Mermaid source beside it in the repo if useful.
- **Screenshots** — PNG/SVG under `images/` for UI examples; redact
  credentials, tokens, personal data and private hostnames.
- **Reviews** — Plannotator (the agent opens the file with the `plannotator`
  tool, `action: annotate`, or you run `/plannotator-annotate <file>`), plus an
  independent report-only review from the `oracle` subagent where available.
- **Fixed section order** — purpose and end-user benefits; features grouped
  logically; architecture at the level of components, responsibilities,
  boundaries and data flows (no deployment internals); 3 representative
  end-to-end examples, each with the domain-level schema; glossary; roadmap and
  ideas.

## Per session or per run

Fill the knobs first, then run once per project:

- `<PROJECT>` name and folder (`servers-project-specs/`,
  `argus-forge-project-specs/`, …).
- Audience line: `an experienced developer who must code the same
  functionalities from scratch` or `a sysadmin/developer who must provide the
  same functionalities from scratch`.
- Diagrams: at will where they clarify (default) — or none for a plain
  handover.
- Screenshots: allowed or required for UI projects; skip for libraries/CLIs.
- Roadmap and ideas: included by default; drop if the document is a frozen
  contract.
- Review: `oracle` report-only pass plus Plannotator owner pass (or owner only).
- Closeout: README link and commit only on the owner's explicit call.

## The loop

1. **Ground the facts.** Read the existing README, specs, code and running UI
   enough to describe behavior; do not transcribe implementation. Ask the owner
   for what the repository cannot tell you — scope, hosts/VPSes, intended
   end-user benefits, roadmap.
2. **Draft the markdown** in the fixed section order. Write for a rebuilder with
   no access to this repo: concepts, user-visible behavior, rules, limits,
   roles, lifecycle, data relationships. No languages, frameworks, libraries,
   file paths, commands, code or internal class/table names. Domain schemas
   only — fields, types, relationships, invariants, not DDL.
3. **Add diagrams** where they carry meaning (end-to-end workflow, domain
   lifecycle, data model, pipeline) and **images** for UI examples. Keep Mermaid
   inline when the reader can render it; export SVG+PNG pairs into `images/`
   for a self-contained zip, and embed with relative links.
4. **Independence audit** before review:
   ```sh
   # swap in the project's real stack tokens
   rg -n 'src/|\.ts\b|\.py\b|package\.json|Dockerfile|sqlite|React|Vite' <doc>
   ```
   Rewrite every hit into a functional statement. Check every glossary term used
   is defined; check every `![...](...)` target exists under the package folder.
5. **Independent review.** Send the package to the `oracle` subagent with
   report-only instructions; apply every must-fix/should-fix in place. The
   reviewer does not edit the files.
6. **Owner review.** Present the doc in Plannotator (`plannotator` annotate, or
   `/plannotator-annotate <file>`), address every annotation, and re-present
   until the owner closes the review. An empty or closed Plannotator session is
   not approval.
7. **Handover / closeout.** Zip the folder and verify it unzips with images
   resolving; only on the owner's call, link it from the project README and
   commit.

## Verification

- The folder is `zip -r <project>-project-specs.zip <project>-project-specs/`-safe:
  doc + `images/` only, every image link relative and present. Unzip to a temp
  directory and open the markdown as the check.
- All six sections are present, including 3 representative examples with
  domain-level schemas.
- The implementation-leak grep returns nothing, or only approved references
  (e.g. a named external product the reader must integrate with — mark it as
  context).
- Glossary defines every domain term; roadmap/ideas are clearly separated from
  shipped behavior.
- `oracle` review applied; Plannotator annotations answered.
- Redaction pass over screenshots and prose: no tokens, keys, personal data or
  private hostnames. Where an owner-facing explanation needs the host inventory
  (`SERVERS-LEO.md`), keep it separate from the handover doc.

## Failure modes

- **Implementation leak** — prose drifts to frameworks and file paths after a
  few sections. Audit; do not trust the first draft.
- **Diagram flip-flop** — starting with "no diagrams" and asking for them later
  reworks diagrams and prose. Decide the knob before drafting.
- **Examples without data schemas** — use cases that read like marketing do not
  let a rebuilder design storage or validation. Require the schema per example.
- **Images outside the package or absolute links** — broken zip. Keep `images/`
  beside the doc and test the unzip.
- **Secret-bearing screenshots** — real UI captures can show tokens, emails or
  hostnames; redact before adding.
- **Mixed audiences** — a handover doc and an owner-facing explainer answer
  different readers; keep them separate rather than blending host details into
  the handover.
- **Reviewer edits** — subagent review is report-only; the author applies fixes.
- **Claiming done on an empty review** — see step 6.
- **Roadmap read as shipped** — label planned features and ideas explicitly.

## Project knobs

Name/folder (`<PROJECT>`), audience sentence, diagrams and screenshots on/off,
include roadmap and ideas, which independent reviewer (oracle), and whether the
closeout adds a README link and commit (owner call).
