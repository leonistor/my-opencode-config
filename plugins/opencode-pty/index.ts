// Local plugin package for opencode-pty on OpenCode V2.
//
// Why this file exists at all:
//   opencode-pty's V2 plugin is a subpath export (`opencode-pty/v2`), which
//   OpenCode cannot install from a config package spec — npm parses
//   `opencode-pty/v2` as the GitHub shorthand `github:opencode-pty/v2` and the
//   install fails. So it is shipped as a local plugin *package directory*
//   (OpenCode discovers immediate directories under `plugins/`).
//
// Why it does more than re-export:
//   The published 0.4.0 V2 entry registers its commands but NEVER adds the pty
//   tools to the host, so `pty_spawn`/`pty_write`/`pty_read`/`pty_list`/
//   `pty_kill` are silently missing (upstream issue #86; the fix, PR #61, is on
//   `main` but in no release). Its adapter also wires no exit notifier, so
//   `notifyOnExit: true` silently never sends `<pty_exited>` (issue #90; PR
//   #61's notifier needs PR #89's `msg_`-prefixed id). We register the tools and
//   install a V2 notifier here, mirroring upstream main.
//
// When a release contains #84 (or #88, which adopts it) and #89, remove this
// file and go back to the bare package. Keep the package dir until then: #61 is
// on `main`, but the subpath spec remains uninstallable from opencode.jsonc
// (issue #85).
import base, { ptyTools } from "opencode-pty/v2"
import { tool } from "@opencode-ai/plugin"
import { setManagerNotifier } from "opencode-pty/plugin/pty/manager"
import { NotificationManager } from "opencode-pty/plugin/pty/notification-manager"

type V1Tool = {
  description: string
  args: Record<string, unknown>
  execute: (args: never, context: never) => Promise<unknown>
}

async function registerPtyTools(ctx: any): Promise<void> {
  const transform = ctx?.tool?.transform
  if (typeof transform !== "function") return
  await transform((editor: any) => {
    if (typeof editor?.add !== "function") return
    for (const [name, definition] of Object.entries(ptyTools as Record<string, V1Tool>)) {
      editor.add({
        name,
        description: definition.description,
        // The V1 tool definitions describe their args as a Zod raw shape; V2
        // wants JSON Schema. Same conversion upstream uses.
        input: tool.schema.toJSONSchema(tool.schema.object(definition.args)),
        execute: async (input: unknown, context: unknown) => {
          const result = await definition.execute(input as never, context as never)
          // The pty tools return strings; adapt to the V2 result envelope.
          return typeof result === "string" ? { content: result } : result
        },
      })
    }
  })
}

const originalSetup = (base as { setup?: (ctx: any) => unknown }).setup

// V2 exit notifications. 0.4.0's V2 setup never wires a notifier and never
// initialises NotificationManager's client, so `notifyOnExit: true` is a silent
// no-op while pty_spawn's output tells the agent to wait for `<pty_exited>`.
// This mirrors upstream main's V2SessionNotifier with PR #89's `msg_`-prefixed
// id, so the notification is accepted and starts a new turn in the spawning
// session.
const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"

let lastTimestamp = 0
let counter = 0

// Vendored from @opencode/schema/identifier (ascending()): 12 hex time+counter
// chars, then 14 random base62 chars. Time-prefixed ids sort chronologically.
function ascendingId(): string {
  const timestamp = Date.now()
  if (timestamp !== lastTimestamp) {
    lastTimestamp = timestamp
    counter = 0
  }
  counter++
  const current = BigInt(timestamp) * 0x1000n + BigInt(counter)
  const time = Array.from({ length: 6 }, (_, index) =>
    Number((current >> BigInt(40 - 8 * index)) & 0xffn)
      .toString(16)
      .padStart(2, "0"),
  ).join("")
  const bytes = crypto.getRandomValues(new Uint8Array(14))
  return time + Array.from(bytes, (byte) => alphabet[byte % 62]).join("")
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
        // Stable per PTY, so a kill/exit race reconciles to one message.
        id = `msg_${ascendingId()}`
        exitMessageIds.set(pty, id)
      }
      try {
        // 0.4.0's .d.ts marks buildExitNotification private, but the runtime
        // method is public and does not touch `this.client`.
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

export default {
  ...base,
  setup: async (ctx: any) => {
    const cleanup = await originalSetup?.(ctx)
    await registerPtyTools(ctx)
    installV2Notifier(ctx)
    return cleanup
  },
}
