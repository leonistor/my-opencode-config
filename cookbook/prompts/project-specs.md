# Kickoff prompt — project specs handover

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../project-specs.md`](../project-specs.md).

```text
Create a handover package in `<project>-project-specs/` for `<project>` using ~/.config/opencode/cookbook/project-specs.md — read that recipe first; it is the source of truth.

Context: repo <path>; audience <experienced developer / sysadmin/developer> who must rebuild the same functionalities from scratch; diagrams <at will / none>; screenshots <yes / no>; include roadmap and ideas <yes / no>; review <oracle report-only + Plannotator / owner only>.

1. Write `<project>-project-specs/<PROJECT>-PROJECT-SPECS.md` in the recipe's section order: purpose and end-user benefits; features grouped logically (bullets and short paragraphs); architecture (components, responsibilities, boundaries, data flows); 3 representative end-to-end examples with domain-level data schemas; glossary; roadmap and ideas. Functional aspects only — no languages, frameworks, libraries, file paths, commands, code, or internal class/table names.
2. Include diagrams at will where they clarify (Mermaid inline; export SVG+PNG pairs to `<project>-project-specs/images/` when the package must be self-contained). Put any screenshots in `images/` with relative links. Redact credentials, tokens, personal data and private hostnames.
3. Run the independence audit: grep for implementation leaks, check glossary coverage, verify every image link exists, and confirm the folder unzips with images intact.
4. Submit the package to the `oracle` subagent with report-only instructions; apply every must-fix/should-fix in place.
5. Present the final document in Plannotator for my review and address every annotation.

Report the package path, review results and verification evidence. Do not commit or push until I ask.
```
