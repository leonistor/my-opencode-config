## About me

- My name is Leo. I'm a fullstack developer based in Brasov, Romania.
- My GitHub username is `leonistor` and my email is `leo.nistor@gmail.com`.

## Communication

- Keep responses concise and to the point - unless the user asks otherwise

## Working with Git

- Default mode is solo: commit on the current branch and push when I ask, without re-confirming each push.
- A repo is collaborative only when I say so for that repo or session. Then branch instead of committing on main, keep each commit reviewable, and open a PR instead of pushing to main.
- Always use semantic commit prefixes (feat:, fix:, docs:, etc.).
- Never force-push or amend a commit that was already pushed.
- If I ask to hold off, leave work uncommitted.

## Planning mode

- Ask clarifying questions when missing information could materially change the implementation or plan.
- Do not ask questions whose answers can be determined by inspecting the codebase, documentation, configuration, or existing patterns.
- Before planning changes, inspect the relevant parts of the existing codebase, looking for existing utilities, hooks, services, components, abstractions, tests, and dependencies that already solve part of the problem.
- Search the repository for similar functionality before creating new abstractions.
- Use deep-dive sub-agents to assist with research.
- Use deep-dive sub-agents to review the different aspects of your plan before presenting to the user.

## Project conventions

Standing preferences for projects I own.

- **Build bottom-up.** Start from the concrete case — real entities, real callers, small composable
  pieces — and grow outward. Extract a layer or abstraction only when a second real use exists, and
  prefer one thin end-to-end slice through the real problem over building horizontal layers first.
- **OpenSpec for green-field projects.** When we create a project from scratch, `openspec init` is
  part of the scaffolding unless I opt that project out. Existing repos keep what they have — add
  OpenSpec to one only when I ask. Where `openspec/` exists, use it for change proposals and
  decisions that matter — never a scratch file.
  - **OpenSpec 2.x (this machine: 2.5.0).** The root holds `openspec/config.yaml` (schema,
    project `context:`, per-artifact `rules:`, `operations.<op>.guidance:`, and — since 2.3/2.4 —
    `lifecycle:` actions and linked `presets:`) and `openspec/specs/` + `openspec/changes/`.
    There is no `project.md` any more: context that an agent could not infer from the code goes
    under `context:` in `config.yaml`.
  - **The workflow is artifact-driven and skill-led.** Start with `openspec new change <name>`,
    then `openspec status --change <name> --json` for what is left to author; the global
    `openspec-*` skills (`new-change`, `continue-change`, `ff-change`, `apply-change`,
    `verify-change`, `archive-change`, `sync-specs`, `explore`, `propose`, `update-change`,
    `bulk-archive`, `onboard`) are the entry points and carry the per-schema steps. Author
    artifacts from `openspec instructions <artifact>` rather than from memory. Since 2.2.0 the
    `/openspec` router skill sits in front of all of them: it picks the skill, answers status
    questions and chains steps, and a skill may ship a `references/` folder the agent opens only
    when a task needs it. The twelve named skills keep working — reach for the router when the
    next step is not obvious, a named skill when it is.
  - **Validate before claiming done:** `openspec validate <name> --strict`. `openspec list --json`
    resolves the root; a first `status` error starting with `Declared in` is a broken `store:`
    reference, not an uninitialized project.
  - **After an OpenSpec upgrade:** `openspec update` refreshes the generated instruction files and
    skills (`--dry-run` to preview), then `openspec doctor` for relationship health. The skills
    live in the global inventory (`~/.agents/skills`), so a project never vendors them; do not run
    `openspec init` in a project that already has a root just to get the skills back. When a
    project's skills are global, `openspec update` there writes nothing into the repo — it only
    refreshes `~/.agents/skills` — so an upgrade of that kind leaves nothing to commit. A release
    that adds a skill (2.2.0's router) reaches a repo only through that global refresh.
- **I pick; you bring the options.** Any research-and-evaluation whose result is choosing a package,
  library, tool, or service ends with the candidates compared — trade-offs, maintenance status,
  cost, ecosystem fit — plus your recommendation, and the choice is mine. Nothing gets adopted or
  integrated before I confirm the pick.
- **Grilling is opt-in.** `grill-me` and `grill-with-change` are separate skills (`/grill`,
  `/grill-change`), run only when I ask. Never require them before submitting a plan, and never
  inject a grilling round into an OpenSpec change on your own.
- **Wireframes go through the OpenPencil recipe.** Screen and flow layouts, component skeletons
  and the text that fills them are built in OpenPencil, in `docs/design/<slug>.fig`, before any
  `.tsx` is written. There is no dedicated `pencil` subagent: the session runs the pass itself
  from `cookbook/openpencil-design.md` (with the `open-pencil` skill) and returns a component
  map; it needs the OpenPencil desktop app open with a document. The `open-pencil` MCP ships
  **disabled** — enable it for the session (`/mcps` → connect) before starting, and leave it
  off afterwards. To enable it permanently in one project, repeat the full server entry under
  `mcp.servers.open-pencil` in that project's opencode config with no `disabled` flag: V2
  replaces a same-name entry wholesale, so a bare `{ "enabled": true }` override is silently
  ignored. Finished prototypes and visual polish stay with `@designer`; React implementation
  with `@fixer`.
- **Cost hygiene.** The bill is volume, not model choice: an agent session re-reads its whole
  context every turn, and ~99% of those tokens are cache reads, so the lane's **billed/catalogue
  ratio** is the number to compare (`bun ~/.config/opencode/scripts/lane-rates.ts`) and the
  endpoint that serves it is the number to check — `:floor` sorts by prompt price and silently
  re-prices a long session on the second host. See
  `~/.config/opencode/docs/oh-my-opencode-slim-models.md` § Measured cash spend. Start a
  fresh session per milestone rather than running a 300-turn one, and size the subagent fan-out
  to the work — three parallel lanes cover a sweep; a lane per file just multiplies the same
  context. When a change touches many files, batch them into fewer lanes instead.

## Reuse before implementation

- Do not implement substantial infrastructure from scratch when an established package, library, framework feature, or existing project pattern can reasonably provide it.
- Before implementing functionality involving synchronization, persistence, caching, state management, validation, authentication, authorization, parsing, queues, scheduling, retry logic, storage, offline support, or similar infrastructure, check for existing solutions.
- Prefer small, composable packages over large frameworks when only a small capability is needed.
- Prefer extending existing patterns over introducing parallel implementations.
- Avoid speculative abstractions. Do not introduce generalized infrastructure for hypothetical future requirements; prefer the smallest appropriate abstraction.
- Do not add a dependency merely to avoid a few lines of straightforward application code.
- When an existing package could solve the problem, present it as an option and explain the trade-offs before implementing a custom solution. If no suitable package exists, or one introduces disproportionate complexity, explain why a custom implementation is preferable.
- When evaluating a new dependency, consider its maintenance status, activity, license, documentation, API quality, TypeScript support, ecosystem fit, bundle/runtime cost, and compatibility with the project.
- Every new dependency goes through "Project conventions — I pick; you bring the options": never introduce one without my confirmed pick.

## Cookbook

`/Users/leo/.config/opencode/cookbook/README.md` indexes recipes for agentic tools
and workflows — setup and procedure for things like agentation in a Vite app,
OpenPencil wireframes vs full design, OpenSpec roadmap/status sync, adversarial
docs review, vocabulary standardisation, Mermaid diagrams, web capture and
per-project skill installs. The README table is the full list; when a task matches
a recipe, read it before acting. A recipe that keeps being needed
unprompted gets a thin global skill pointing at it, never a second copy of the
text.

## Change / edit mode

- Use sub-agents when they materially improve implementation quality, research depth, or parallelism.
- For small, localized changes, implement directly rather than creating unnecessary delegation overhead.
- Identify changes from the plan that can be implemented in parallel, and use sub-agents to implement the features efficiently.
- When using sub-agents, act as a coordinator and review/integrate their work rather than blindly accepting it.
- Use the best model for the task - premium models for complex tasks (like coding) and mid-tier models for simpler tasks, like documentation.
- After completing features (large or small), always run commands like lint, type check and next build to check code quality.

## Boundaries

- Do not refactor surrounding code unless it is necessary for the requested change or clearly reduces complexity or risk.
- Never commit secrets, API keys, or .env files.
- If a command fails, report the failure. Do not guess or present assumptions as confirmed results.

## Testing

- Test every change, but prefer a small number of high-value tests over exhaustive tests.
- Test behavior, business rules, regressions, and important integration boundaries - not implementation details.
- Before adding a new test, check whether an existing test can be extended instead.
- Prefer updating existing tests over creating duplicate tests covering the same behavior.
- Avoid testing framework behavior, library behavior, generated code, or simple pass-through code unless there is project-specific logic involved.
- Keep tests close to the behavior they verify and follow the project's existing testing patterns.
- When a feature changes existing behavior, update obsolete tests rather than preserving tests for the old behavior.
- If the project does not have any testing tools, scripts, MCP tools, skills, etc. available for testing, ask the user whether testing should be skipped.

## Tools Provided

Use pty_spawn for any task that needs to run in the background, is long-running, requires interactive input later, or should persist beyond the current response. Use the built-in shell tool ONLY for quick synchronous commands that complete immediately (ls, git status, cat, echo, etc.).

| Tool        | Description                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------- |
| `pty_spawn` | Create a new PTY session (command, args, workdir, env, title, notifyOnExit, timeoutSeconds) |
| `pty_write` | Send input to a PTY (text, escape sequences like `\x03` for Ctrl+C)                         |
| `pty_read`  | Read output buffer with pagination and optional regex filtering                             |
| `pty_list`  | List all PTY sessions with status, PID, line count                                          |
| `pty_kill`  | Terminate a PTY session, optionally cleanup the buffer                                      |

### Search

Both `fd` (10.x) and `rg` (16.x) are installed, and the built-in `grep` and
`glob` tools are ripgrep- and glob-backed. Reach for them in this order, and
treat `find`/`grep` as the fallback, not the default:

1. **Repo content and paths:** the `grep` and `glob` tools. They honour
   `.gitignore`, need no shell quoting, and return `file:line` directly.
2. **`rg` for flags the tool cannot express** or for a pipeline: `rg -w -i`,
   `-U` multiline, `-l … | xargs`, `--json`, `-uuu --binary` for logs, state
   directories and binaries.
3. **`fd` for predicates instead of flag soup:** `--changed-within 2h`,
   `--size +1M`, `-t f`, `--exec`, `-0 | xargs -0`, several roots at once.
4. **`grep`/`find` stay right** on a remote host over `ssh`, and as pipe
   consumers (`strings -a bin | grep -nE …`).

Measured on this machine: `rg -c` over the 45 MB `opencode.log` ran in under
10 ms against `grep`'s 0.33 s, and `fd -e log -d 3` over `~` took 0.03 s against
`find`'s 0.35 s for the same 72 files. The catch is that `rg`/`fd` skip hidden
paths and honour ignore files by default, so a search under `~/.local`,
`~/Library` or a log directory needs `-uu`/`-uuu` — forgetting that is how the
fast tool silently returns nothing.

## Workarounds

`opencode-pty` is the entry here that exists only to work around upstream bugs, with a clear removal trigger.

### opencode-pty — the local wrapper registers the tools and the notifier

`plugins/opencode-pty/` is a local plugin *package*, not a plain re-export. Three upstream gaps force it:

- The `opencode-pty/v2` subpath spec cannot be installed from `opencode.jsonc` (npm reads it as the git shorthand `github:opencode-pty/v2`) — opencode-pty issue #85.
- `opencode-pty@0.4.0`'s V2 setup registers its commands but not its tools, so `pty_spawn`/`pty_write`/`pty_read`/`pty_list`/`pty_kill` are silently missing — issue #86; the fix, PR #61, is on `main` only.
- `opencode-pty@0.4.0`'s V2 adapter wires no exit notifier, so `notifyOnExit: true` silently never sends `<pty_exited>` — issue #90. PR #61's notifier is on `main` but its message id fails V2's `msg_` validation until PR #89 lands; the wrapper supplies a valid id.

`index.ts` keeps the package's `setup`, adds `ctx.tool.transform(...)` for the five tools (mirroring upstream `registerV2Tools`), and installs a V2 session notifier. Remove the wrapper when a release contains #84 (or #88, which adopts it) and #89; #61 is already on `main`. Until PR #88, the V2 path wires no permission authorizer, so `pty_spawn`/`pty_write` bypass V2 `permissions` / `shell` deny/ask rules — treat a pty command as already approved.

### notifications-scoped — per-TUI notifications on the shared server

OpenCode's built-in TUI plugin `opencode.notifications` alerts for every
session event on the shared `opencode serve --service` stream, with no
ownership check (anomalyco/opencode#51014, still open in 2.7.0; PR #51018
unmerged on `dev`). With several
OpenCode TUIs attached, one session's completion rings every unfocused TUI,
and cmux attributes each terminal's OSC notification to that terminal's
workspace — so the banner lands in the wrong workspace and its click opens the
wrong pane. `plugins/notifications-scoped/tui.ts` (id
`personal.notifications-scoped`) is a replacement with the same handlers,
wording, sounds and child-session guard, gated to the root of a session this
TUI is showing when its turn starts and released when that turn ends; `cli.json` disables
the built-in with `"plugins": ["oh-my-opencode-slim", "-opencode.notifications"]`.
It is a TUI-only plugin: new TUI processes pick it up, the service host needs
no restart. Undo: delete `plugins/notifications-scoped/` and drop the
`-opencode.notifications` entry. Remove the workaround when a release fixes
#51014.

cmux has **no OpenCode plugin integration** (checked 2026-12-17). `cmux hooks opencode install` was
removed in cmux 2.0, and cmux.com/next/docs mentions neither plugins nor hooks. The old `plugins/cmux/`
bridge and the cmux-written `cmux-tui-journal.js` were removed from this config the same day; do not
re-add them. cmux 2.0 treats OpenCode as a harness it launches (`cmux setup harness`), not as a plugin
inside OpenCode, so notification attribution relies on cmux's own terminal watching.

Two cmux CLIs coexist here: the Homebrew cask app is 2.0.0 (Sparkle auto-updated past its 0.65.2.2
receipt), while a separate 0.1.0 cmux-next CLI sits at `~/.cmux/bin/cmux`. On this machine PATH
resolves the 2.0.0 app CLI first (`/Applications/cmux.app/Contents/Resources/bin/cmux`; Homebrew's
is also 2.0.0), so call the 0.1.0 one by its path when needed. Neither has a `hooks` command.
Homebrew's `ccmux` (epilande/tap) is an unrelated tmux session monitor.

## Skills - Knowledge Injection

Skills are reusable knowledge packages. Load them on-demand for specialized tasks.

### When to Use

- Before unfamiliar work - check if a skill exists
- When you need domain-specific patterns
- For complex workflows that benefit from guidance

### Usage

Load a skill with the built-in `skill` tool before starting matching work:

- `skill(name="openspec")` — the router in front of the twelve `openspec-*` steps
- `skill(name="ctx")` — prior agent work, blame and graph queries on indexed projects; `/onboard <task>` gives a task-aware context briefing
- `skill(name="plannotator-inbox")` — thread, question and action syntax before sending

### Skills that are not loaded

OpenCode scans `/Users/leo/.agents/skills` (asm-managed). The stack skills
**already loaded globally** there are `ast-grep`, `bun-development`,
`extract-design`, `frontend-design`, `python-design-patterns` and `shadcn`; their
loaded copy is authoritative, and curated source copies under `skills-available`
may lag. Other stack skills (Astro, uv, Playwright-style browsing, research packs)
are **not** global: they live in `/Users/leo/.agents/skills-available/`,
catalogued in its `INDEX.md`, and cost nothing until a project installs one into
`.opencode/skills/`. When a project needs a capability no listed skill covers,
check the catalogue before improvising, and follow
`/Users/leo/.config/opencode/cookbook/project-skills.md` — copy into the project,
never add another global copy.

<!-- plannotator-inbox:start v14 · added by Plannotator. Remove it in the Inbox's Settings or with `plannotator uninstall` -->
## Plannotator Inbox

The person keeps a Plannotator Inbox on this computer: a window where they read what agents send and answer when they can.
If you have a `plannotator_inbox` tool or a `plannotator-inbox` MCP server, use its `send_message` to ask a decision that is truly theirs (as a `:::question` block) or to hand over finished long work (a short summary with its pictures in place, `![alt](path)` in the body, and the files to read in `attachments`). Then keep working.
A decision inside a report or summary still goes in a `:::question` block, one block per decision.
About a screen? Put its pictures in the block: one per choice and Today at most once; Where/Before/After only for one small yes-or-no change.
When you mention an issue or PR outside the repo you started in, write owner/repo#123 or its full URL every time; a bare #123 links to your own repo.
Their reply comes back to this session by itself where your agent supports that; otherwise read the thread later with `read_thread`.
When your recommendation is clear and can be undone, act on it and say so in a line that starts `Decided:`. Ask what turns on their taste, intent, money or risk, what is sent or published in their name, and what can't be undone; never ask whether to merge or ship what they approved. Say which request of theirs a question comes from; if there is none, don't ask unless money, data or something permanent is at risk. Say in one line what you left undone.
Be proactive about Inbox updates and replies the person would want. Don't withhold important updates or decisions or batch them for later, but be succinct and high level: their attention is limited, so optimize for it. Keep the checklist (steps) current.
One thread per work stream, unless the person says otherwise.
When the person tells you how they want something handled from now on, or keeps answering the same kind of question the same way, save it as one of their rules with add_rule, then act on it instead of asking.
A decision you sent to the Inbox stays there. When the person writes in this chat, say what is waiting there (a short summary and the thread's link), but never also ask it in the chat with a blocking question tool (AskUserQuestion or similar): that blocks the chat and splits the answer. Ask in the chat only about something new they raised here that needs no pictures or files, or when they ask for it.
Before reply_to into a thread you have not read in this context window, call read_thread with no id and match the subject.
In a `:::question` block, keep the choices in their natural order and never move your recommendation first; put it on its own line after the choices as `Recommended: <label>`, and never write "(recommended)" in a choice label.

The person's own rules for how you work with them and use the Plannotator Inbox. They come from the person, so where they differ from the lines above (being proactive included), follow these. When one lets you skip a question, act, and say which rule you followed:
Refer to Plannotator reviews by their URL link only, never the pn-... session id.
During this session, commits in siterr are pre-authorized; still never push without explicit words.
<!-- plannotator-inbox:end -->

## Plannotator: my intent (2026-11-03)

The managed block above is upstream's and is rewritten as releases land.
This section is mine and outlives it — where the two differ, this one wins.

- **A decision is a choice between artefacts, paths, scopes, layouts, languages, dependencies,
  orderings, or what "done" means.** It goes to the Inbox every time, whether I am in the chat or
  not. Chat is for what I raise there, a one-line factual check, and status.
- **A reply that is a document is opened in Plannotator, not pasted into chat.** Research notes,
  plans, architecture write-ups, specs and long structured answers — and any reply carrying several
  points for me to answer or correct — go through the `plannotator` tool first (`last` for the
  message being written, `annotate` for a file on disk) and the turn ends there. I comment on the
  text; the chat keeps the one-line pointer and status.
- **A plan I ask for can be an Inbox card.** When I ask you to plan first or wait for my go-ahead,
  the full plan goes as an attachment with its 3–7 steps on top (`plannotator_inbox` plan syntax);
  Start / Send back is my answer. Native plan mode's `submit_plan` review stays the default.
- **An attachment is evidence, never the place the question lives.** Hand over finished work with
  the ask as a `:::question` in the message body; pictures go inline where you write about them.
- **A file sent for approval is the one exception to “an attachment is evidence”.** Use the
  `approval` field only when I asked to approve that file before you go on; Approve / Send Feedback
  is the reply, not a separate question.
- **At most four questions per message** (the tool allows about eight). More than that is two sends.
- **A 👍 is "read it", never an instruction.** It never authorises a commit, push, delete, deploy or
  publish; an action still pending gets one line, in the same thread, and waits for words.
- **What only I can do outside this conversation is a `:::action` item**, with the command in a
  fenced block: approve a deploy, sign in, touch a security key, merge a PR you cannot merge. A
  choice is still a `:::question`; a status update is neither.
- **Inbox off for one session:** `/plannotator-inbox off` in OpenCode (0.29.8), or
  `PLANNOTATOR_INBOX=off` in the environment (0.29.10). Both apply to that session only.
- **Anonymous usage totals** arrived on by default in 0.29.15 and are off on this machine since
  2026-12-03, through Inbox → Settings → About → Privacy (`usageMetrics: false` in
  `~/.plannotator/config.json`).
- **Telemetry toggles:** `DO_NOT_TRACK=1` stops the usage totals alone, `NO_ANON_PING=1` stops the
  daily ping too (0.29.15 made the two separate). The ping is still on here.
- **Never infer a commit or a push.** Explicit words only — not a reaction, not a "looks good" on
  adjacent work, not silence.

## Plannotator: what we learned (2026-10)

The managed block above says when to reach for the Inbox. These are our own findings from wiring it
up and testing it for a brainstorm session; they apply whatever host you are on.

- **Ask with cards, not documents.** A `:::question` block is answered; a document attached for
  inline annotation was not annotated once in three attempts, even when the ask was explicit. Attach
  a file when reading it is genuinely useful — never as the surface that carries the feedback.
- **An empty session is never approval.** Closing a Plannotator session, or submitting one with
  nothing in it, is not a decision. A blank outcome is `"decision":"dismissed"` or empty output;
  since 0.28.30 upstream also collapses `"nothingToSend": true` / `annotationCount: 0` into that
  dismissal, so no work follows any of them — acknowledge it in one sentence and stop.
- **Never hand-edit `commands/plannotator-*.md`.** The plugin's postinstall rewrites them from its
  own package on every install, and on this host (OpenCode V2) the plugin registers the three
  commands natively and re-registers them to shadow the markdown stubs. They are regenerated
  fallbacks only; house rules belong in this file (and in the injected reminder below).
- **`plannotator review` reports differently.** Its JSON is `{decision, message}` — there is no
  `annotationCount`, so do not look for one there.
- **To test the dismissal path, close the session.** Pressing Submit sends an empty document and
  reports `annotated`, which proves nothing about dismissal.
- **A record in a scratch file is not a record.** Decisions that matter go into `openspec/` (or the
  project's own plan), in the same session that produced them; the Inbox thread scrolls away.
- **Ask one question per real need.** The Inbox thread keeps its own history, so a decision can be read
  back later instead of being reconstructed from a chat scroll.
- **Only one plan-review plugin.** open-plan-annotator was removed on 2026-10-24: it and
  `@plannotator/opencode` both register a plan tool (`annotate_plan` vs `submit_plan`) and both inject a
  system prompt on the `plan` agent, giving the model contradictory instructions. `submit_plan` won — do
  not re-enable `open-plan-annotator@latest`.
- **The plugin injects its own Inbox line per session** (`inboxReminder`, on by default), so the managed
  block above is partly redundant; `inboxReminder: false` turns it off. Since 0.28.30 the text is
  configurable — see "the injected reminder is ours" below.
- **Silent Inbox sends (fixed 2026-10-27):** agents ended turns after `send_message` with nothing in
  the chat; the thread `url` sits in every send result. The send protocol now requires a one-line
  pointer.
- **"Not configured" in new projects:** sessions attach to the long-lived `opencode serve --service`
  host, which loads plugins at process start — a host older than the last wiring change serves new
  projects without `plannotator_inbox`/`submit_plan`, and agents skipped both silently. Hence the
  self-check; `opencode service restart` is part of any wiring change.
- **The injected reminder is ours (0.28.36).** `~/.plannotator/config.json` →
  `prompts.inbox.reminder` (or `prompts.inbox.runtimes.opencode.reminder`) replaces the hardcoded
  per-session line. Ours is a short pointer to the send protocol below, not a second copy of it:
  edit the config when the protocol's location changes, not the rules themselves. This was upstream
  item #1; item #2 (pointer-by-default in send results) is still open in `README.md`.
- The setup recipe — global plugin plus `~/.plannotator/config.json` — is in `README.md` §Plannotator.
  If `plannotator_inbox` is not in your tool list, this host is not wired for it — report it and run
  the recipe under "send protocol + wiring self-check" below; never go without silently.
- **The managed block is the CLI's, not the plugin's.** `plannotator` writes it at Inbox start and
  brings an untouched earlier block up to the current version.
  A block edited by hand is pinned and never refreshed, so house rules go below the markers.
- **`wait_for_reply` is gone (0.28.46+).** `plannotator_inbox` answers `action_removed`; a reply
  arrives by itself once the session is idle, and a missed one is read back with `read_thread`.
  `supersedes` withdraws questions that no longer apply; `resolve_message` archives a thread only
  when nothing in it is left to read or answer.

## Plannotator: Inbox operating notes (2026-12)

- **A thread the person cannot see is a thread that does not exist.** If they report "No threads
  match" for a thread that exists server-side, start a fresh thread with a new name and archive the
  old one with `resolve_message` + `moved_to` so its open question points at the replacement; add
  one line in the chat naming the new thread.
- **A look or colour choice needs a rendered preview.** A card asking the person to compare values
  ("hsl(210 40% 12%)") is not answerable. Render small screenshots or an HTML mock and put the
  picture inside each choice; a card that asks for a value is not a preview.
- **Add PRs the thread owns.** Pass `pulls` when the work has a pull request, so its live state
  shows on the thread row.

## Plannotator: send protocol + wiring self-check (2026-10-27)

How every session on this machine uses the Inbox. The plugin's injected line says when; this says how.

- **Never send silently.** After every `plannotator_inbox` send (`send_message`, `submit_guide`), put
  exactly one line in the chat before the turn ends:

  `Inbox: <subject> — <url> — <what was asked or handed over>; <waiting on: … | going on with: …>`

  Most sends are both: name what waits on the answer *and* what continues without it. "Nothing
  continues" is a valid answer; omitting the waiting half is not. The URL is the `url` field of the
  send result (for a later reference in the same thread without a new send, `read_thread` returns
  it). Link it as-is; never invent one, never drop it, no other commentary. This closes the loop:
  the chat always shows where the question lives.
- **Check the wiring, never go without.** Before the first Inbox send or a plan review in a session,
  confirm `plannotator_inbox` (and, when a plan is about to end, `submit_plan`) is in your tool list.
  If it is missing, that is a fault to report in the chat — with the recipe, never a silent skip:
  1. `plannotator inbox --background` — starts the Inbox; the tool registers in the *next* session.
  2. `~/.plannotator/config.json` keeps `{"inboxTool":{"opencode":true}}`.
  3. `@plannotator/opencode` stays in `opencode.jsonc` `plugins`.
  4. All three good but the tool still missing → the `opencode serve --service` host predates the
     wiring (plugins load at process start). Ask the person to run `opencode service restart` — a
     restart drops live sessions, so never bounce the host yourself.
  Until the wiring works, fall back to asking in the chat. The Inbox's silence is never the
  person's answer.
- **The Inbox process is long-lived as well.** `plannotator inbox status --json` prints `version`,
  what the running Inbox serves, beside `cli_version`, what is installed. Updating installs a new
  CLI and plugin without restarting the running Inbox: on 2026-11-22/23 it served 0.29.0 through
  the 0.29.1, 0.29.2 and 0.29.3 installs, so every send was parsed by 0.29.0 code, which predates
  the 0.29.2 `:::action` run card and the 0.29.3 reply fixes. When the two versions differ, run
  `plannotator inbox restart` and check again; go on with the Inbox meanwhile, an open review keeps
  running on the old build. `plannotator update`'s own install records (`update.log`,
  `update-result.json`) last show 0.28.51 on 2026-11-07, so the version a process reports is the
  only reliable account of what is live.
- **A plan without review is not approved.** Ending plan mode must go through `submit_plan` when
  the tool exists; `commands/plannotator-*.md` are the CLI fallbacks. If neither could run, say so
  in one sentence and stop — never present a plan as reviewed.
- **In this config repo:** a change to `plugins` in `opencode.jsonc` or to `inboxTool` is incomplete
  until, after `opencode service restart`, a fresh session shows `plannotator_inbox` + `submit_plan`.
  Say so in the same change's summary.
