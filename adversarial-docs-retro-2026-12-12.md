# Adversarial docs review — usage notes and hiccups (2026-12-12)

Project: `/Users/leo/work/grimoire` (fork `verify/v1.6.0-lex`).
Inputs: `~/.config/opencode/skills/adversarial-docs-review` and
`~/.config/opencode/cookbook/adversarial-docs-review.md`.
Output: `docs/research/docs-review-2026-12-12.md` in the project.

## What ran

- Full pass after a prior partial pass (`docs-review-2026-12-10.md`) had no Lane A.
- Owner explicitly picked `opencode-go/gpt-6-luna` for Lane A; that model was set
  on a fresh `explorer` subagent. Lanes B and C ran in parallel as read-only
  `explorer` subagents on disjoint scopes. No provider call occurred outside the
  approved Lane A session and one unintended call noted below.
- Entry set, contract set, deny list and the 11-question set were defined before
  the author wrote answers to a temp file. Lane A never saw those answers.
- Four Mermaid diagrams and two coverage fixes were added to
  `docs/04-development.md` before Lane A, because the previous note required the
  blind lane to have that structure to describe.
- Baseline: branch, HEAD `8f12a3db…`, full `git status`, `git diff --stat`,
  docs-links and API-doc check outputs saved to a temp file. The tree was not
  clean: four implementation changes were uncommitted.
- Result: no FALSE claims. Four confirmed wording/coverage fixes were applied
  after the lanes. Most lane findings were candidates or context, not defects.

## What worked

- Asking for a model family as an answerable Inbox card got a real pick quickly;
  the model was then explicit and auditable in the note.
- Writing author answers to a temp file first kept Lane A genuinely blind.
- Disjoint B/C scopes produced complementary tables: B found UI/entry-doc
  wording issues, C verified the new API contract end to end.
- Direct re-reads resolved almost every candidate. One example: Lane B marked
  the `HD:` folder-hint doc as unverified; a direct read of
  `daemon/src/import/markdown-parser.ts:28,44` dismissed it.
- The inverse residue grep used a regex sanity check first, then reported all
  58 `littleimp` hits as paths, aliases, legacy-archive notes or problem URIs.

## Hiccups

| Hiccup | What happened | Fix / lesson |
| --- | --- | --- |
| Decision cards with numeric color values were unusable | The owner answered "show me a minimal preview, I can't choose on hsl numbers". | For look/color choices, generate small rendered screenshots first and put the image inside each choice. A card asking for a value is not a preview. |
| Inbox thread not visible | The owner reported "No threads match" for a reply thread that existed server-side. | Re-asked as a fresh thread with a new name, then archived the old thread with `moved_to` so its open question pointed at the new one. Recipe should include this fallback. |
| Frozen tree was not clean | The recipe assumes a clean tree; this run had four uncommitted changes. | Record HEAD, `git status --short` and `git diff --stat` as the baseline, and state explicitly which changes are in scope. Do not claim a clean-tree measurement. |
| Coverage fixes had to land before Lane A | The previous note required diagrams before the next pass; adding them during the lanes would invalidate the blind read. | Split "prerequisites to the measurement" from "post-review fixes". Land prerequisites, then freeze, then run lanes. |
| Lane B/C candidates were not defects | Several `PARTLY STALE` / `UNVERIFIED` rows came from narrow code reads or external facts. | Keep candidate vs confirmed strict. Add a "context, not defect" column for version strings in public docs that intentionally track a published release. |
| Version strings looked stale | `SECURITY.md` and `docker-deployment.md` say 1.5.0 while `package.json` is 1.6.0; an MCP example says 1.1.0. | Fork/public-docs context resolved them. Recipe should require reading the repository's release policy before calling a version stale. |
| Mermaid render check had no local CLI | No `mmdc` installed; installing one would be a new dependency. | Use Plannotator's rendered view. Empty session / closed review is **not** approval, only "no annotation"; record it as pending. Recipe needs an explicit "empty review is not a render pass" rule. |
| Unintended provider call | A manual screenshot smoke created a bookmark in a provider-configured local daemon; normal ingest called the LLM. | Never create bookmarks in a provider-configured daemon during a probe. Use a mocked daemon or disable the provider. Add this to the provider-boundary step. |
| "Line numbers as found before corrections" needs discipline | Fixes were applied after the lanes. | Write the note with pre-fix line numbers before editing, or capture exact line numbers in the baseline. Do not silently renumber. |
| Private task board absent | `../_project-work/grimoire/tasks/` does not exist on this host. | Do not create local-only records; put the note in `docs/research/` and add it to `docs/README.md`. |

## Proposed recipe improvements

1. Add a **decision-card preflight**: model family, scope, and whether visual
   choices need rendered previews. Put the model pick and consent in the same
   card; never infer a provider call from a general "review the docs" request.
2. Add a **fresh-thread fallback** for Inbox visibility problems: new thread +
   `moved_to` on the old open question, with a one-line chat pointer.
3. Rewrite the freeze step for real working trees: record HEAD, status and diff
   stat; define "in-scope uncommitted changes"; freeze only after prerequisite
   fixes land.
4. Add an explicit **context, not defect** verdict for findings that are true
   but explained by project policy (published release line, illustrative
   examples, compatibility aliases).
5. Add a **render-check acceptance rule**: Plannotator rendered view or GitHub
   preview; an empty/closed review is recorded as pending, not passed.
6. Add a **provider safety line**: read-only checks fine; creating bookmarks,
   running ingest or re-enrichment needs explicit consent or a mocked daemon.
7. Keep the "every finding carries verdict + `file:line`" rule, and add: a
   candidate dismissed on direct read stays in the note as dismissed, never as
   a silent omission.
8. Point the docs index at the newest note so the instrument is reused.

## Open for next run

- Lane A must use a model family different from GPT-6 Luna.
- Confirm Mermaid rendering in Plannotator; this run's session closed with no
  annotations.
- The `UNVERIFIED` external claims (store listings, Android share target,
  historical dev-data count) need owner evidence or should stay candidates.
