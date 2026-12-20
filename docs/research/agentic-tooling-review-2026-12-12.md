# Agentic tooling review — 2026-12-12

Review of `AGENTS.md`, the `opencode-pty` local wrapper, Plannotator,
OpenSpec and the cookbook index. The approved parts were applied on 2026-12-12;
this document keeps the reasoning, the exact edits and the verification record.

## What is healthy

- **Plannotator:** CLI and Inbox both `0.29.29`; `plannotator update --check`
  says up to date; `update-state.json` agrees. No version action needed.
- **OpenSpec:** CLI `2.4.0`. `openspec update --dry-run --json` in `servers`
  reports no changes, and the global `openspec` router already carries
  `presets` / `lifecycle` in its reference answers. The skills are current.
- **Cookbook:** `web-capture` and `diagrams` recipes exist; `diagrams` has a thin
  global `mermaid-diagrams` skill. The `AGENTS.md` index sentence was the only
  stale part; it now points at the README table and names diagrams.

## 1. opencode-pty: `notifyOnExit` is a silent no-op on V2 (must fix)

### Root cause

The published package is still `opencode-pty@0.4.0` (published 2026-09-18; npm
latest today). Its V2 entry:

- registers commands, but not the five PTY tools — the local wrapper adds those;
- creates `createV2Adapter()` with **no notifier**, and never calls
  `initManager(client)`, so `NotificationManager.client` stays `null`.

The exit callback therefore calls `sendExitNotification`, which returns
immediately. No error, no log, no `<pty_exited>` message.

The tool's own output makes this worse: when `notifyOnExit=true`, `pty_spawn`
appends a system reminder telling the agent to end its turn and wait for the
future `<pty_exited>` message, and never poll. The agent obeys and is never
woken.

This matches the sessions from last week: Dec 11–12 Grimoire runs used
`notifyOnExit: true` repeatedly from Code Mode. One reasoning trace says
“I must end turn and wait for `<pty_exited>`. Per instructions, don't poll.”
The next user turn was “probe from time to time because pty notifications might
be broken.” On Dec 12 another trace says “I shouldn't poll per the system
reminder … But”. A restored-memory note from Dec 11 also records “probe a
long-running background PTY … and verify whether” — the workaround was already
being carried between sessions. I found no delivered `<pty_exited>` prompt in the
Dec 11–12 session; the failure is the V2 path, not the tool's intent.

### Upstream state

- PR #61 (tools + V2 notifier) is on `main` since 2026-09-19, after 0.4.0.
- PR #89 (valid `msg_`-prefixed notification ID) is **still open**. The notifier
  on `main` uses `id: pty_<id>_exited`, which V2 rejects: `SessionMessage.ID`
  validates a `msg_` prefix. So even copying `main`'s notifier verbatim would
  still fail on this host.
- PR #84 (bare npm ref / dual-mode export) is open; PR #88 (permissions, and it
  adopts #84) is open.
- No release since 0.4.0. Waiting for a patch release is not a plan.

### Fix

In the local wrapper, after the package's setup, install a notifier that mirrors
`main`'s `V2SessionNotifier` but with PR #89's ID fix. `SessionMessage.ID`
validates a `msg_` prefix; upstream uses `@opencode/schema`'s `ascending()`
(12 hex chars of time/counter + 14 random chars), so IDs sort chronologically.
Do **not** use a bare random UUID: it can land in the middle of the session's
message order.

```ts
// plugins/opencode-pty/index.ts
import { setManagerNotifier } from "opencode-pty/plugin/pty/manager"
import { NotificationManager } from "opencode-pty/plugin/pty/notification-manager"

// Vendored from @opencode/schema/identifier (ascending()): 12 hex time+counter
// chars, 14 random base62. Vendored rather than adding @opencode/schema to the
// wrapper's dependency tree for one function.
const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
let lastTimestamp = 0
let counter = 0
function ascendingId(): string {
  const timestamp = Date.now()
  if (timestamp !== lastTimestamp) {
    lastTimestamp = timestamp
    counter = 0
  }
  counter++
  const current = BigInt(timestamp) * 0x1000n + BigInt(counter)
  const time = Array.from({ length: 6 }, (_, i) =>
    Number((current >> BigInt(40 - 8 * i)) & 0xffn).toString(16).padStart(2, "0"),
  ).join("")
  const bytes = crypto.getRandomValues(new Uint8Array(14))
  return time + Array.from(bytes, (b) => alphabet[b % 62]).join("")
}

const exitMessageIds = new WeakMap<object, string>()
const notificationManager = new NotificationManager()

function installV2Notifier(ctx: any): void {
  const session = ctx?.session
  if (!session || typeof session.prompt !== "function") {
    console.warn("[opencode-pty] ctx.session.prompt unavailable — exit notifications disabled")
    return
  }

  setManagerNotifier({
    async sendExitNotification(pty: any, exitCode: number) {
      if (!pty?.parentSessionId) return
      let id = exitMessageIds.get(pty)
      if (!id) {
        // Stable per PTY so a kill/exit race reconciles to one message.
        id = `msg_${ascendingId()}`
        exitMessageIds.set(pty, id)
      }
      try {
        // 0.4.0's .d.ts marks buildExitNotification private, but the runtime
        // method is public and does not touch `this.client`. A cast keeps this
        // working without copying the message builder.
        const build = notificationManager as unknown as {
          buildExitNotification(session: any, exitCode: number): string
        }
        await session.prompt({
          sessionID: pty.parentSessionId,
          id,
          text: build.buildExitNotification(pty, exitCode),
        })
      } catch (error) {
        console.error("[opencode-pty] failed to deliver exit notification:", error)
      }
    },
  })
}
```

Call `installV2Notifier(ctx)` after `registerPtyTools(ctx)`, and return the base
setup's cleanup value if it returns one.

Why this layer: the wrapper is already required by issue #85, the subpath spec
still cannot be installed from `opencode.jsonc`, and a release is not imminent.
Patching `node_modules` would be erased by the next install; waiting for 0.4.1
leaves the trap live.

### Interim rule if the shim is not applied yet

Never set `notifyOnExit: true` on this host. For a finite command, do not end
the turn waiting for a notification: run it synchronously with the built-in
shell tool when it fits, or spawn with `notifyOnExit: false` and wait in the
same turn with a bounded `pty_read` / `pty_list` check (or a `timeoutSeconds`
that bounds it). For dev servers and daemons, leave `notifyOnExit` false
regardless: they exit only when killed, and the wake-up would arrive after the
work has moved on.

### Known gap, separate from this fix

PR #88 also wires `ctx.permission.assert`; until it lands, the V2 path has no
permission authorizer, so `pty_spawn` / `pty_write` bypass `permission.bash`
deny/ask rules (issue #80). Treat a PTY command as already approved. This is a
security gap, not a notification bug; decide separately whether to copy PR #88's
authorizer into the wrapper.

### Verification

1. `cd plugins/opencode-pty && bun build index.ts --target bun --outfile /tmp/pty-wrapper.js`
   — proves imports and syntax.
2. The log shows a watcher on `plugins/opencode-pty/index.ts` and plugin reloads
   after edits, but hot-reload semantics are unproven: a reload may reinstantiate
   the module singleton and orphan live PTYs. Verify whether a restart is needed;
   if it is, ask Leo to run `opencode service restart`; do not bounce the live
   host unasked.
3. In a scratch session, spawn `bash -c 'sleep 2; echo done'` with
   `notifyOnExit: true`, end the turn, and confirm `<pty_exited>` starts a new
   turn **in the spawning session** — this proves `parentSessionId` survives the
   wrapper's V1 `execute(input, context)` passthrough. Check
   `~/.local/share/opencode/log/opencode.log` for `[opencode-pty]` errors if it
   does not.
4. Repeat once with a failing command (`exit 1`) and once with a
   `pty_kill` racing a short exit, to check the non-zero path and the stable-ID
   reconciliation. Do not use a long-lived daemon as the test.

### Live verification (2026-12-12)

All three passed in the live host after the wrapper reloaded:

- `bash -c 'sleep 2; echo pty-notify-ok'` → `<pty_exited>` exit 0, last line
  `pty-notify-ok`, delivered as a new turn in this session.
- `bash -c 'echo expected-failure; exit 1'` → `<pty_exited>` exit 1.
- `sleep 5` killed immediately after spawn → one `<pty_exited>` (exit 0), no
  duplicate from the kill/exit race.

The wake arrived in the spawning session, so `parentSessionId` propagation
through the wrapper is proven. No `[opencode-pty]` errors appeared.

### Documentation update (applied)

`AGENTS.md` § Workarounds still said only two upstream bugs and named #84 as the
removal trigger. It now:

- names the third bug: 0.4.0 V2 adapter has no exit notifier, so `notifyOnExit`
  is a silent no-op (issue #90);
- states that the wrapper registers tools **and** the notifier;
- sets the removal trigger to a release containing **#84 (or #88, which adopts
  it) and #89 (`msg_` notification ID)** — #61 is already on `main`;
- notes the permission gap until #88.

The “One thing …” intro was also replaced: the section also contains cmux, which
is explicitly not a workaround, so it now names `opencode-pty` as the only
workaround entry.

## 2. Plannotator 0.29.29: no update, but the notes drifted

`plannotator update --check` is clean. The running Inbox and the CLI agree at
0.29.29. `update-result.json` still records `v0.28.51`; that is a stale install
record, not the live version. The authoritative check is
`plannotator inbox status --json` (`version` == `cli_version`).

Relevant changes since the notes were last refreshed (0.29.15):

- **0.29.28 — plans as Inbox cards.** An agent asked to plan first can attach the
  full plan and put its 3–7 steps on top; Start / Send back is the answer.
  This is a second plan surface beside native `submit_plan`.
- **0.29.28 — approve a file.** `send_message` gained an `approval` field; the
  file tile carries Approve / Send Feedback and the verdict comes back as the
  reply.
- **0.29.28 — Don't ask again, Done pile.** Answered question cards can persist a
  rule; finished threads fold into Done.
- **0.29.19+ — checklist on every agent; `steps` and `pulls`.** A thread can
  carry the person's checklist and live PR state.
- **0.29.21 — agents can rename a thread.**
- **0.29.29 — local code review lists the repository's own skills** (e.g.
  `.agents/skills/pr-review/SKILL.md`).

Applied `AGENTS.md` edits, kept small:

1. Delete the version parentheticals (“v1 → v9 in a month / v9 current”) rather
   than bump them: the managed block's own header carries the version, and a
   bump guarantees the same staleness next release.
2. Add to “my intent”: a plan I ask for can be an Inbox card (full plan attached,
   3–7 steps on top); native `submit_plan` stays the plan-mode default.
3. Add one line to “my intent” for the file-approval exception, and one line to
   “Inbox operating notes” for `pulls`: add PRs the thread owns so their live
   state shows on the thread. The managed block already says to keep the
   checklist current; do not repeat it.

Not worth adding: the Done pile mechanics, `snooze_thread`, `rename_thread`, the
0.29.29 local-review skill picker. They are UI affordances, not agent rules.

## 3. OpenSpec 2.4.0: presets and lifecycle actions

`AGENTS.md:38` still says 2.3.0. The installed CLI is 2.4.0 and the global skills
are current (`openspec update --dry-run` is clean), so this is a doc fix, not an
upgrade.

### Presets (2.4.0)

- `openspec preset extract <name> <collection>` moves `rules`, `operations`,
  `lifecycle` and the default schema into a preset, links it, and switches
  in-progress changes that use that schema.
- `openspec preset add <name> <repo-or-path>` links an existing preset;
  `openspec preset update` moves the link to the collection's latest commit.
- A change keeps its preset until archived; `openspec status` shows it. Preset
  settings merge **before** the project's; `preset extract` leaves `context` in
  the project (a preset may still define its own context).
- Every collaborator and CI must be on 2.4.0+; older CLIs ignore `presets:`
  silently. Do not unlink a preset while a change is using it.
- Same-name lifecycle action in a preset and the project is an error.

Presets are real and documented, but **not worth adopting for the roadmap-sync
setup now**. The shareable surface is a few YAML lines; the seal semantics
already differ per repo (name equality vs date prefix), a preset cannot carry
the generator or `STATUS.md`, and propagation needs a per-project
`openspec preset update` — a silent-drift vector across three repos to DRY ~10
lines of guidance. Revisit only when a fourth repo needs the exact same setup.
The `context` block stays local either way. If you want presets for a different
shared convention (vocabulary rules, a common schema), the commands above are
ready; this recommendation is specific to the seal workflow.

### Lifecycle actions (2.3.0)

- `lifecycle:` in `config.yaml` attaches actions to six hooks:
  `change.create.before|completed`, `change.apply.before|completed`,
  `change.archive.before|completed`.
- `auto` runs unprompted; `suggest` offers and waits.
- They are **agent instructions, not background jobs or event delivery**.
  Direct `openspec new change` / `openspec archive` run nothing; actions are not
  enforcement gates. `openspec lifecycle actions` is read-only diagnosis.
- Use them for a discrete checkpoint step, not for ongoing conventions (those
  belong in `rules` / `operations`).

### Recipe correction

`cookbook/openspec-roadmap-sync.md:75-80` says “OpenSpec has no post-archive
hook”. That is now misleading: `change.archive.completed` exists. But it is an
agent-level instruction hook, not a reliable post-archive event, and the direct
CLI archive does not run it. The pre-commit guard remains the only enforcement.
Replace the sentence with that distinction; do not add a lifecycle action or a
preset for this recipe.

Do **not** move the generator into a lifecycle action as the primary mechanism.
`operations.archive.guidance` already reaches the agent before the archive and
can name the command, the touch step and the seal; a lifecycle action would
duplicate it, and an `auto` action cannot make the human roadmap judgement. If a
repo has no pre-commit hook yet, a `suggest` action on `change.archive.completed`
is a reasonable stopgap, not the target design.

### AGENTS.md OpenSpec bullet (applied)

Bumped 2.3.0 → 2.4.0 and added `presets:` / `lifecycle:` to the config
description. That is enough for the global file; the preset-vs-hook judgement
belongs in this review and the recipe, not in every session's context.

## 4. Cookbook index (applied)

`AGENTS.md:100-107` enumerated most recipes but omitted `diagrams`, while
`web-capture` was already mentioned. The sentence now reads as a pointer rather
than an exhaustive list and includes Mermaid diagrams (GitHub and Plannotator
render them; Plannotator 0.29.16–17 made diagrams clean, pannable pictures in
threads and plans). The recipe is the decision layer; the `mermaid-diagrams`
skill is the pointer. `kaneo` and `astro-caret-store-kickstart` stay out of the
sentence; the README table remains the full index.

## 5. Housekeeping — history-search retired (applied 2026-12-12)

- `opencode-history-search-v2@latest` was removed from `opencode.jsonc`, and the
  `~/Library/Application Support/opencode/opencode.db` symlink was deleted.
  `ctx 2.7.0` imports the live DB directly. The live tool catalog dropped
  `history_search` after the config change; no host restart was needed for the
  removal to take effect in this session.
- `README.md` § Memory and `RESOURCES.md` § `ctx` now record the retirement and
  the 2.7.0 state.
- `update-result.json` still says v0.28.51. It is harmless; do not edit it by
  hand. `plannotator update --check` and `inbox status` are the live answers.

## Oracle review

Oracle confirmed the PTY root cause in the installed dist and the layer choice
(wrapper, not `node_modules` or waiting). It found two corrections, both applied:

- **The random UUID was an ordering risk.** PR #89 uses
  `@opencode/schema`'s `ascending()` — 12 hex time/counter chars plus a random
  tail — so message IDs sort chronologically. A random UUID can land mid-history.
  The shim vendors `ascending()`; no new dependency.
- **`buildExitNotification` is not actually private at runtime.** 0.4.0's `.d.ts`
  marks it private, but the method is public and never touches `this.client`.
  Reusing `NotificationManager` through a typed cast is smaller than copying the
  builder; the shim does that.

It also flagged two things treated as explicit checks, not assumptions: the
notification must arrive **in the spawning session** (proves `parentSessionId`
survives the wrapper's V1 `execute` passthrough), and the plugin-watcher
hot-reload semantics are unproven (a reload may orphan live PTYs). It agreed the
non-zero exit and kill/exit race belong in the test.

On the docs, Oracle was more conservative than the first draft: drop the preset
recommendation (a few YAML lines are not worth a cross-repo drift vector; revisit
on a fourth repo), correct the recipe's “no post-archive hook” sentence rather
than adding a lifecycle action, delete the Plannotator version parenthetical
instead of bumping it, and keep the AGENTS.md OpenSpec change to the version and
config description. Those changes are reflected above. It did not independently
re-verify the Dec 11–12 session-DB evidence, but the installed code path is
confirmed broken, so the fix does not depend on that evidence.

## Applied order (2026-12-12)

1. **P0** — PTY notifier shim + Workarounds text + build check + live delivery
   test. Passed.
2. **P1** — OpenSpec version bump + roadmap-sync recipe correction. No preset,
   no lifecycle action.
3. **P2** — Plannotator: version parentheticals deleted, plan-card bullet,
   file-approval exception and the `pulls` line added.
4. **P3** — Cookbook index (diagrams) and Workarounds opener.
5. **Housekeeping** — history-search plugin and symlink retired; README and
   RESOURCES updated.

## Approval

Applied from the Plannotator review (`pn-6d660e`) on 2026-12-12: the PTY shim,
the AGENTS.md doc edits, the roadmap-sync correction, the cookbook index, and the
history-search retirement. Verification: `bun build` for the wrapper passes, and
the live exit-0, non-zero and kill/exit-race notifications all arrived in the
spawning session.
