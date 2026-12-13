# Kickoff prompt — siterr site kickstart

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../siterr-site-kickstart.md`](../siterr-site-kickstart.md).

```text
Start a new site at ~/work/<name> using ~/.config/opencode/cookbook/siterr-site-kickstart.md — read that recipe first; it is the source of truth.

Context: <business, what it sells, realm, domain, locales, brand kit if known, integrations>.

1. Update the scaffold: git -C ~/work/siterr pull. Do not clone or pull ~/src upstreams at kickstart.
2. Write the intake at ~/work/<name>.intake.json — name, domain, realm, template are required; ask me for anything you cannot infer.
3. Run bun bin/siterr plan --intake <file> and show me the plan before rendering. Render with bun bin/siterr new --intake <file> --out ~/work/<name>.
4. Install and gate: bun install, then check, lint, format:check, parity, test, build — report exact commands and exit codes.
5. Run openspec init (2.4.1), seed the base + realm specs, then propose the first change for my approval before implementing anything.
6. Flag any recipe claim that has drifted from siterr instead of guessing.

Do not commit or push until I ask.
```
