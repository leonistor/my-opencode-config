import { Plugin } from "@opencode/plugin/tui"

/**
 * Replacement for OpenCode's built-in `opencode.notifications` TUI plugin.
 *
 * The built-in plugin alerts for every session the shared server reports
 * (opencode issue #51014), so with several OpenCode TUIs attached to
 * `opencode serve --service`, one session's "Session done" / permission /
 * question event rings every unfocused TUI. cmux attributes each terminal's
 * OSC notification to that terminal's workspace, which puts the banner in
 * the wrong workspace.
 *
 * This version keeps the same events and wording but only alerts for sessions
 * this TUI owns: the session currently on screen (or its root session) and a
 * session this TUI has shown while a turn was running. Pair it with
 * `"plugins": ["-opencode.notifications"]` in cli.json.
 */
export default Plugin.define({
  id: "personal.notifications-scoped",
  setup(context) {
    const ownedRoots = new Set<string>()
    const running = new Set<string>()
    const done = new Set<string>()
    const forms = new Set<string>()
    const permissions = new Set<string>()

    const rootOf = (sessionID: string): string => {
      try {
        return context.data.session.root(sessionID) ?? sessionID
      } catch {
        return sessionID
      }
    }

    const viewedRoot = (): string | undefined => {
      const route = context.ui.router.current()
      return route?.type === "session" ? rootOf(route.sessionID) : undefined
    }

    const rememberViewed = () => {
      const current = viewedRoot()
      if (current) ownedRoots.add(current)
    }

    const owns = (sessionID: string): boolean => {
      const root = rootOf(sessionID)
      return root === viewedRoot() || ownedRoots.has(root)
    }

    // The router is not documented as event-driven; polling keeps a session
    // owned after the user moves to the home screen mid-turn.
    const timer = setInterval(rememberViewed, 1000)
    rememberViewed()

    const notify = (sessionID: string, message: string, sound: string, title?: string) => {
      if (!owns(sessionID)) return
      const session = context.data.session.get(sessionID)
      const child = session?.parentID !== undefined
      context.attention.notify({
        title: title ?? session?.title,
        message,
        notification: child ? false : { when: "blurred" },
        sound: { name: sound, when: "always" },
      })
    }

    const hasRunningChild = (sessionID: string) =>
      context.data.session.family(sessionID).some((id) => {
        if (id === sessionID) return false
        const child = context.data.session.get(id)
        return child?.parentID === sessionID && context.data.session.status(id) === "running"
      })

    const clearExecution = (sessionID: string) => {
      running.delete(sessionID)
      done.delete(sessionID)
    }

    const finish = (sessionID: string) => {
      if (!owns(sessionID)) return
      if (done.has(sessionID)) return
      done.add(sessionID)
      if (running.has(sessionID)) {
        running.delete(sessionID)
        return
      }
      const session = context.data.session.get(sessionID)
      notify(sessionID, "Session done", session?.parentID ? "subagent_done" : "done")
    }

    const stops = [
      context.data.on("form.created", (event) => {
        if (forms.has(event.data.form.id)) return
        if (!owns(event.data.form.sessionID)) return
        forms.add(event.data.form.id)
        notify(event.data.form.sessionID, "Input needs response", "question", event.data.form.title)
      }),
      context.data.on("form.replied", (event) => forms.delete(event.data.id)),
      context.data.on("form.cancelled", (event) => forms.delete(event.data.id)),
      context.data.on("permission.asked", (event) => {
        if (permissions.has(event.data.id)) return
        if (!owns(event.data.sessionID)) return
        permissions.add(event.data.id)
        notify(event.data.sessionID, "Permission needs input", "permission")
      }),
      context.data.on("permission.replied", (event) => permissions.delete(event.data.requestID)),
      context.data.on("session.execution.started", (event) => {
        rememberViewed()
        clearExecution(event.data.sessionID)
      }),
      context.data.on("session.execution.succeeded", (event) => {
        const sessionID = event.data.sessionID
        if (!context.data.session.get(sessionID)?.parentID && hasRunningChild(sessionID)) return
        finish(sessionID)
      }),
      context.data.on("session.execution.interrupted", (event) => finish(event.data.sessionID)),
      context.data.on("session.execution.failed", (event) => {
        const sessionID = event.data.sessionID
        if (!owns(sessionID)) return
        if (done.has(sessionID)) return
        if (running.has(sessionID)) return finish(sessionID)
        running.add(sessionID)
        if (!["provider.free-limit", "provider.go-limit", "provider.go-access"].includes(event.data.error.type))
          notify(sessionID, event.data.error.message, "error")
        context.ui.toast.show({ sessionID, title: "Session failed", message: event.data.error.message, variant: "error" })
        finish(sessionID)
      }),
    ]

    return () => {
      clearInterval(timer)
      for (const stop of stops) stop()
    }
  },
})
