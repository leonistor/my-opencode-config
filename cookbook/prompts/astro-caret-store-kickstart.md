# Kickoff prompt — Astro + CaretCMS store kickstart

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../astro-caret-store-kickstart.md`](../astro-caret-store-kickstart.md).

```text
Start a new store at ~/work/<name> using ~/.config/opencode/cookbook/astro-caret-store-kickstart.md — read that recipe first; it is the source of truth.

Context: <what the store sells, market/locale, URL, brand tokens if known>.

1. Run ~/src/sync-sources.sh before anything else. If it prints CHANGED, send one Inbox summary with the commit ranges; if unchanged, say so in one line and continue. Do not create an automation, and do not use the old clones under ~/work/zeno-store/.
2. Scaffold by thin infrastructure copy from ~/work/zeno-store/zeno-astro-caret — follow the recipe's exact copy / replace / drop lists.
3. Install with @latest only, no pins; regenerate bun.lock and SOURCES.md. Node >=22.23.4.
4. Run openspec init (2.4.0), seed the eight core specs (no compliance-pages), then propose the first change for my approval before implementing anything.
5. Keep Agentation dev-only behind AGENTATION=1 with a port chosen for this project; copy .opencode/opencode.jsonc.
6. Verify with the recipe's gate and report exact commands and exit codes. Flag any recipe claim that has drifted from the current repos instead of guessing.

Do not commit or push until I ask.
```
