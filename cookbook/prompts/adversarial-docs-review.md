# Kickoff prompt — adversarial documentation review

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../adversarial-docs-review.md`](../adversarial-docs-review.md).

```text
Run an adversarial documentation review on <repo> using ~/.config/opencode/cookbook/adversarial-docs-review.md — read that recipe first; it is the source of truth.

Context: entry set <files in reading order>, contract set <schemas, generated status/roadmap, reference pages>, deny list <dirs that would leak answers>, source-of-truth precedence <order>, vocabulary table <if any>, gate commands <list>. Trigger: <onboarding | rename/restructure | gate log disagrees | quarterly>.

1. Freeze the tree read-only. Record branch, commit and the output of every gate command as the measured baseline.
2. I answer the 6-8 fact questions and 2-3 adversarial questions first; timestamp and set those answers aside before lane A runs.
3. Lane A: a different model family, docs only, with the deny list enforced. It cites file:line, marks confidence and may answer "not answered by the documentation". Do not show it code, tests, specs or my answers.
4. Lanes B and C run in parallel on disjoint files: factual claims in entry docs, then contracts and generated numbers. Each returns a table of TRUE / STALE / FALSE with evidence. Lane D runs only for a rename, over exactly the modules the commit touched.
5. Inverse completeness check: prove the retired-term regex matches a known hit, then grep live docs and specs. Diff the residue against the set the change recorded. Do this again after any archive that renamed something.
6. Reconcile: two lanes or a direct code read makes a finding confirmed; a single-lane item stays a candidate; anything unmeasured is UNVERIFIED. Agreement proves nothing; disagreement is the signal. Verify counts by running the producing command, not by reading prose.
7. Read the docs as a person, then write docs/research/docs-review-YYYY-MM-DD.md with the recipe's fixed sections, line numbers as found before corrections, an explicit Held up list and honest Limits. No OpenSpec change and no fixes until I call the fix pass.

Report the confirmed FALSE/STALE tables and the note path. Do not commit or push until I ask.
```
