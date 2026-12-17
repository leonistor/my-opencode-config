#!/usr/bin/env bun
/**
 * Measure what each OpenCode MCP server costs in model context.
 *
 * Reads the merged OpenCode config for a project (global user config + every
 * ancestor/project opencode.json(c) / .opencode/opencode.json(c), later files
 * replacing same-name servers wholesale), connects to each server's MCP
 * endpoint long enough to fetch `initialize.instructions` and `tools/list`,
 * and reports the per-server cost in OpenCode's own prompt estimator
 * (text chars / 4, tool JSON chars / 3.5).
 *
 * Run from the project directory:
 *   bun ~/.config/opencode/cookbook/scripts/measure-mcps-cost.ts
 *   bun ~/.config/opencode/cookbook/scripts/measure-mcps-cost.ts --all
 *   bun ~/.config/opencode/cookbook/scripts/measure-mcps-cost.ts --json
 *
 * Flags:
 *   --project <dir>     project directory (default: cwd)
 *   --all               also probe disabled servers (shows cost if enabled)
 *   --add name=url      add a plugin-registered remote server not in config
 *   --timeout <ms>      startup/catalog timeout per server (default 60000)
 *   --json              emit machine-readable JSON instead of markdown
 *   --verbose           include the largest tools per server
 */

import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { spawn } from "node:child_process";

const HOME = homedir();

interface ServerDef {
  type?: string;
  command?: string[];
  cwd?: string;
  environment?: Record<string, string>;
  url?: string;
  headers?: Record<string, string>;
  oauth?: unknown;
  disabled?: boolean;
  enabled?: boolean;
  codemode?: boolean;
  timeout?: unknown;
  [k: string]: unknown;
}

interface Entry {
  name: string;
  def: ServerDef;
  source: "global" | "project" | "extra";
  sourcePath?: string;
  deprecated?: boolean;
}

interface ProbeResult {
  instructions?: string | null;
  tools: Array<Record<string, unknown>>;
  serverInfo?: unknown;
  protocolVersion?: string;
  error?: string;
}

interface ResultRow extends Omit<Entry, "def"> {
  kind: "local" | "remote";
  enabled: boolean;
  codemode: boolean;
  probed: boolean;
  instructionsChars: number;
  instructionBlockChars: number;
  instructionBlockTokens: number;
  rawInstructionTokens: number;
  catalogTokens: number;
  codeModePromptTokens: number;
  toolsCount: number;
  toolsJsonChars: number;
  directToolsTokens: number;
  directTotalTokens: number;
  largestTools: Array<{ name: string; chars: number; tokens: number }>;
  serverInfo?: unknown;
  error?: string;
  notes: string[];
}

interface Args {
  project: string;
  all: boolean;
  json: boolean;
  verbose: boolean;
  timeoutMs: number;
  adds: Array<{ name: string; url: string }>;
  help: boolean;
}

function parseArgs(argv: string[]): Args {
  const a: Args = {
    project: process.cwd(),
    all: false,
    json: false,
    verbose: false,
    timeoutMs: 60_000,
    adds: [],
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--all") a.all = true;
    else if (arg === "--json") a.json = true;
    else if (arg === "--verbose") a.verbose = true;
    else if (arg === "--help" || arg === "-h") a.help = true;
    else if (arg === "--project") a.project = resolve(argv[++i] ?? ".");
    else if (arg === "--timeout") a.timeoutMs = Number(argv[++i] ?? "60000");
    else if (arg === "--add") {
      const pair = argv[++i] ?? "";
      const eq = pair.indexOf("=");
      if (eq < 1) throw new Error(`--add expects name=url, got: ${pair}`);
      a.adds.push({ name: pair.slice(0, eq), url: pair.slice(eq + 1) });
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown flag: ${arg}`);
    } else {
      a.project = resolve(arg);
    }
  }
  a.project = resolve(a.project);
  return a;
}

function usage(): string {
  return `Measure MCP context cost for an OpenCode project.

Usage: bun measure-mcps-cost.ts [project] [flags]
  --project <dir>   project directory (default: cwd)
  --all             probe disabled servers too (cost if enabled)
  --add name=url    add a plugin-registered remote server not in config
  --timeout <ms>    per-server timeout (default 60000)
  --json            JSON output
  --verbose         include the largest tools per server
  --help            this help
`;
}

function resolveVars(value: string): string {
  return value
    .replace(/\{env:([^}]+)\}/g, (_m, name) => process.env[name] ?? "")
    .replace(/\{file:([^}]+)\}/g, (_m, rawPath) => {
      let p = rawPath.trim();
      if (p.startsWith("~/")) p = join(HOME, p.slice(2));
      else if (p === "~") p = HOME;
      else if (!isAbsolute(p)) p = resolve(HOME, p);
      try {
        return readFileSync(p, "utf8").replace(/\r?\n+$/, "");
      } catch {
        return "";
      }
    });
}

function displayPath(p: string): string {
  const rel = relative(HOME, p);
  return rel && !rel.startsWith("..") && !isAbsolute(rel) ? `~/${rel}` : p;
}

function discoverConfigFiles(project: string): Array<{ path: string; scope: "global" | "project" }> {
  const xdg = process.env.XDG_CONFIG_HOME || join(HOME, ".config");
  const out: Array<{ path: string; scope: "global" | "project" }> = [];
  const seen = new Set<string>();
  const add = (p: string, scope: "global" | "project") => {
    const abs = resolve(p);
    if (!existsSync(abs) || seen.has(abs)) return;
    seen.add(abs);
    out.push({ path: abs, scope });
  };
  // Global config: ~/.config/opencode/opencode.json(c)
  add(join(xdg, "opencode", "opencode.json"), "global");
  add(join(xdg, "opencode", "opencode.jsonc"), "global");
  // Project discovery walks from the filesystem root down to the project,
  // direct opencode.json(c) first, then .opencode/opencode.json(c).
  const dirs: string[] = [];
  let d = project;
  for (;;) {
    dirs.unshift(d);
    const parent = dirname(d);
    if (parent === d) break;
    d = parent;
  }
  for (const dir of dirs) {
    add(join(dir, "opencode.json"), "project");
    add(join(dir, "opencode.jsonc"), "project");
    add(join(dir, ".opencode", "opencode.json"), "project");
    add(join(dir, ".opencode", "opencode.jsonc"), "project");
  }
  return out;
}

function readConfig(path: string): any {
  const text = readFileSync(path, "utf8");
  if (typeof (Bun as any).JSONC?.parse === "function") return (Bun as any).JSONC.parse(text);
  // Fallback: strip // comments and trailing commas (good enough for JSONC config files).
  const stripped = text
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/,\s*([}\]])/g, "$1");
  return JSON.parse(stripped);
}

function loadEntries(args: Args): {
  entries: Map<string, Entry>;
  files: Array<{ path: string; scope: "global" | "project" }>;
  warnings: string[];
} {
  const files = discoverConfigFiles(args.project);
  const entries = new Map<string, Entry>();
  const warnings: string[] = [];
  for (const file of files) {
    let cfg: any;
    try {
      cfg = readConfig(file.path);
    } catch (err: any) {
      warnings.push(`could not parse ${displayPath(file.path)}: ${err?.message ?? err}`);
      continue;
    }
    const mcp = cfg?.mcp;
    if (!mcp || typeof mcp !== "object") continue;
    const servers = mcp.servers;
    if (servers && typeof servers === "object") {
      for (const [name, def] of Object.entries(servers)) {
        if (!def || typeof def !== "object") continue;
        entries.set(name, {
          name,
          def: def as ServerDef,
          source: file.scope,
          sourcePath: file.path,
        });
      }
    }
    // V2 does not put server names directly under `mcp`, but deprecated V1
    // entries still load via the compatibility path. Surface them instead of
    // silently ignoring what a project is actually paying for.
    for (const [key, def] of Object.entries(mcp)) {
      if (key === "servers" || key === "timeout") continue;
      if (!def || typeof def !== "object") continue;
      const shape = def as any;
      if (!("type" in shape || "command" in shape || "url" in shape)) continue;
      warnings.push(
        `${displayPath(file.path)}: MCP server "${key}" is a deprecated V1 entry directly under mcp; move it to mcp.servers and use "disabled": true rather than "enabled".`,
      );
      entries.set(key, {
        name: key,
        def: shape as ServerDef,
        source: file.scope,
        sourcePath: file.path,
        deprecated: true,
      });
    }
  }
  for (const add of args.adds) {
    entries.set(add.name, {
      name: add.name,
      def: { type: "remote", url: add.url },
      source: "extra",
    });
  }
  return { entries, files, warnings };
}

function isEnabled(def: ServerDef): boolean {
  if (def.disabled === true) return false;
  if (def.enabled === false) return false;
  return true;
}

function serverKind(def: ServerDef): "local" | "remote" {
  if (def.type === "remote") return "remote";
  if (def.type === "local") return "local";
  if (typeof def.url === "string") return "remote";
  if (Array.isArray(def.command)) return "local";
  return "local";
}

/** Normalized server name used for its Code Mode namespace. */
function namespaceName(name: string): string {
  return name.replace(/[^A-Za-z0-9_-]/g, "_");
}

/** Reproduce the mcp-guidance block OpenCode emits for a Code Mode server. */
function instructionBlock(name: string, instructions: string): string {
  const ns = namespaceName(name);
  const line = `Use tools from this server through \`execute\` under \`tools["${ns}"]\`.`;
  const indented = instructions
    .split("\n")
    .map((l) => `    ${l}`)
    .join("\n");
  return `<server name="${name}">\n    ${line}\n${indented}\n  </server>`;
}

function tail(s: string, max = 400): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > max ? `…${t.slice(-max)}` : t;
}

function probeLocal(entry: Entry, project: string, timeoutMs: number): Promise<ProbeResult> {
  return new Promise((resolvePromise) => {
    const cmdRaw = entry.def.command;
    if (!Array.isArray(cmdRaw) || cmdRaw.length === 0) {
      resolvePromise({ tools: [], error: "missing command" });
      return;
    }
    const cmd = cmdRaw.map((c) => resolveVars(String(c)));
    const cwd = entry.def.cwd ? resolve(project, resolveVars(String(entry.def.cwd))) : project;
    const env: Record<string, string | undefined> = { ...process.env };
    for (const [k, v] of Object.entries(entry.def.environment ?? {})) env[k] = resolveVars(String(v));

    let settled = false;
    let stderr = "";
    let buf = "";
    let nextId = 1;
    const pending = new Map<number, (msg: any) => void>();
    let proc: ReturnType<typeof spawn>;

    const finish = (result: ProbeResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const pid = proc?.pid;
      if (pid) {
        try {
          process.kill(-pid, "SIGTERM");
        } catch {}
        setTimeout(() => {
          try {
            process.kill(-pid, "SIGKILL");
          } catch {}
        }, 250).unref?.();
      }
      resolvePromise(result);
    };

    const timer = setTimeout(() => {
      finish({
        tools: [],
        error: `timeout after ${timeoutMs}ms${stderr ? ` — ${tail(stderr)}` : ""}`,
      });
    }, timeoutMs);

    try {
      proc = spawn(cmd[0], cmd.slice(1), {
        cwd,
        env,
        stdio: ["pipe", "pipe", "pipe"],
        detached: true,
      });
    } catch (err: any) {
      finish({ tools: [], error: `spawn failed: ${err?.message ?? err}` });
      return;
    }

    proc.on("error", (err: any) => finish({ tools: [], error: `spawn failed: ${err?.message ?? err}` }));
    proc.stdin?.on("error", () => {});
    proc.stderr?.on("data", (d: Buffer) => {
      stderr = (stderr + d.toString()).slice(-2000);
    });
    proc.on("exit", (code, signal) => {
      if (!settled) {
        finish({
          tools: [],
          error: `exited before response (code ${code}${signal ? `, ${signal}` : ""})${stderr ? ` — ${tail(stderr)}` : ""}`,
        });
      }
    });
    proc.stdout?.on("data", (d: Buffer) => {
      buf += d.toString();
      for (;;) {
        const nl = buf.indexOf("\n");
        if (nl < 0) break;
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line.startsWith("{")) continue;
        let msg: any;
        try {
          msg = JSON.parse(line);
        } catch {
          continue;
        }
        if (msg && typeof msg === "object" && typeof msg.id === "number" && pending.has(msg.id)) {
          const fn = pending.get(msg.id)!;
          pending.delete(msg.id);
          fn(msg);
        }
      }
    });

    const send = (obj: unknown) => {
      proc.stdin?.write(`${JSON.stringify(obj)}\n`);
    };
    const request = (method: string, params: unknown) =>
      new Promise<any>((res, rej) => {
        const id = nextId++;
        pending.set(id, (msg) => {
          if (msg.error) rej(new Error(msg.error.message ?? JSON.stringify(msg.error)));
          else res(msg.result);
        });
        send({ jsonrpc: "2.0", id, method, params });
      });

    (async () => {
      try {
        const init = await request("initialize", {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: { name: "measure-mcps-cost", version: "1.0" },
        });
        send({ jsonrpc: "2.0", method: "notifications/initialized", params: {} });
        const tools: Array<Record<string, unknown>> = [];
        let cursor: string | undefined;
        let guard = 0;
        do {
          const res = await request("tools/list", cursor ? { cursor } : {});
          if (Array.isArray(res?.tools)) tools.push(...res.tools);
          cursor = typeof res?.nextCursor === "string" ? res.nextCursor : undefined;
        } while (cursor && ++guard < 50);
        finish({
          instructions: typeof init?.instructions === "string" ? init.instructions : null,
          tools,
          serverInfo: init?.serverInfo,
          protocolVersion: init?.protocolVersion,
        });
      } catch (err: any) {
        finish({ tools: [], error: err?.message ?? String(err) });
      }
    })();
  });
}

function parseRpcText(text: string, contentType: string | null): any[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (contentType?.includes("text/event-stream") || trimmed.startsWith("event:") || trimmed.startsWith("data:")) {
    const msgs: any[] = [];
    for (const chunk of trimmed.split(/\r?\n\r?\n/)) {
      const data = chunk
        .split(/\r?\n/)
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).trim())
        .join("\n");
      if (!data) continue;
      try {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) msgs.push(...parsed);
        else msgs.push(parsed);
      } catch {}
    }
    return msgs;
  }
  try {
    const parsed = JSON.parse(trimmed);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return [];
  }
}

async function probeRemote(entry: Entry, timeoutMs: number): Promise<ProbeResult> {
  const url = resolveVars(String(entry.def.url ?? ""));
  if (!url) return { tools: [], error: "missing url" };
  const baseHeaders: Record<string, string> = {};
  for (const [k, v] of Object.entries(entry.def.headers ?? {})) baseHeaders[k] = resolveVars(String(v));
  let sessionId: string | undefined;
  let protocolVersion: string | undefined;

  const post = async (body: unknown, notification = false) => {
    const headers: Record<string, string> = {
      ...baseHeaders,
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    };
    if (sessionId) headers["mcp-session-id"] = sessionId;
    if (protocolVersion) headers["mcp-protocol-version"] = protocolVersion;
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const sid = res.headers.get("mcp-session-id");
    if (sid) sessionId = sid;
    const text = await res.text();
    if (res.status >= 400) {
      let detail = "";
      try {
        const j = JSON.parse(text);
        detail = j.error_description || j.error || j.message || "";
      } catch {
        detail = tail(text, 160);
      }
      const hint = res.status === 401 || res.status === 403 ? " — needs OAuth sign-in (/mcps) or auth header" : "";
      throw new Error(`HTTP ${res.status}${detail ? `: ${detail}` : ""}${hint}`);
    }
    if (notification) return { text, contentType: res.headers.get("content-type") };
    return { text, contentType: res.headers.get("content-type") };
  };

  try {
    const initRes = await post({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "measure-mcps-cost", version: "1.0" },
      },
    });
    const initMsgs = parseRpcText(initRes.text, initRes.contentType);
    const initMsg = initMsgs.find((m) => m?.id === 1) ?? initMsgs[0];
    if (!initMsg) throw new Error("initialize returned no JSON-RPC message");
    if (initMsg.error) throw new Error(initMsg.error.message ?? JSON.stringify(initMsg.error));
    const init = initMsg.result ?? {};
    protocolVersion = typeof init.protocolVersion === "string" ? init.protocolVersion : undefined;

    await post({ jsonrpc: "2.0", method: "notifications/initialized", params: {} }, true).catch(() => {});

    const tools: Array<Record<string, unknown>> = [];
    let cursor: string | undefined;
    let id = 2;
    let guard = 0;
    do {
      const listRes = await post({
        jsonrpc: "2.0",
        id: id++,
        method: "tools/list",
        params: cursor ? { cursor } : {},
      });
      const msgs = parseRpcText(listRes.text, listRes.contentType);
      const msg = msgs.find((m) => typeof m?.id === "number") ?? msgs[0];
      if (!msg) throw new Error("tools/list returned no JSON-RPC message");
      if (msg.error) throw new Error(msg.error.message ?? JSON.stringify(msg.error));
      if (Array.isArray(msg.result?.tools)) tools.push(...msg.result.tools);
      cursor = typeof msg.result?.nextCursor === "string" ? msg.result.nextCursor : undefined;
    } while (cursor && ++guard < 50);

    return {
      instructions: typeof init?.instructions === "string" ? init.instructions : null,
      tools,
      serverInfo: init?.serverInfo,
      protocolVersion,
    };
  } catch (err: any) {
    return { tools: [], error: err?.message ?? String(err) };
  }
}

async function measure(args: Args): Promise<{
  project: string;
  configs: string[];
  warnings: string[];
  rows: ResultRow[];
  summary: Record<string, number>;
}> {
  const { entries, files, warnings } = loadEntries(args);
  const list = [...entries.values()].filter((e) => args.all || isEnabled(e.def));
  const probes = await Promise.all(
    list.map(async (entry) => {
      try {
        const res =
          serverKind(entry.def) === "remote"
            ? await probeRemote(entry, args.timeoutMs)
            : await probeLocal(entry, args.project, args.timeoutMs);
        return { entry, res };
      } catch (err: any) {
        return { entry, res: { tools: [], error: err?.message ?? String(err) } as ProbeResult };
      }
    }),
  );

  const probedByName = new Map(probes.map((p) => [p.entry.name, p.res]));
  const rows: ResultRow[] = [];
  for (const entry of entries.values()) {
    const enabled = isEnabled(entry.def);
    const codemode = entry.def.codemode !== false;
    const res = probedByName.get(entry.name);
    const probed = res !== undefined;
    const probe: ProbeResult = res ?? { tools: [] };
    const rawInstr = probe.instructions ?? "";
    const instructionBlockChars = rawInstr ? instructionBlock(entry.name, rawInstr).length : 0;
    const instructionBlockTokens = Math.ceil(instructionBlockChars / 4);
    const rawInstructionTokens = Math.ceil(rawInstr.length / 4);
    const tools = probe.tools ?? [];
    const ns = namespaceName(entry.name);
    const catalogTokens = tools.length > 0 ? Math.ceil((`- ${ns}\n`).length / 3.5) : 0;
    const codeModePromptTokens = instructionBlockTokens + catalogTokens;
    const perTool = tools
      .map((t) => {
        const chars = JSON.stringify(t).length;
        return { name: String((t as any).name ?? "?"), chars, tokens: Math.ceil(chars / 3.5) };
      })
      .sort((a, b) => b.chars - a.chars);
    const toolsJsonChars = perTool.reduce((sum, t) => sum + t.chars, 0);
    const directToolsTokens = Math.ceil(toolsJsonChars / 3.5);
    const directTotalTokens = rawInstructionTokens + directToolsTokens;
    const notes: string[] = [];
    if (entry.deprecated) notes.push("deprecated V1 shape under mcp; move to mcp.servers");
    if (!enabled && !probed) notes.push("disabled; rerun --all to probe");
    if (probe.error) notes.push(probe.error);
    if (res && res.tools.length === 0 && !res.error) notes.push("no tools returned");
    if ("enabled" in entry.def && entry.def.enabled !== undefined) notes.push('uses "enabled"; V2 uses "disabled": true');
    if (!codemode) notes.push("codemode:false — tools are exposed directly");
    rows.push({
      name: entry.name,
      source: entry.source,
      sourcePath: entry.sourcePath,
      deprecated: entry.deprecated,
      kind: serverKind(entry.def),
      enabled,
      codemode,
      probed,
      instructionsChars: rawInstr.length,
      instructionBlockChars,
      instructionBlockTokens,
      rawInstructionTokens,
      catalogTokens,
      codeModePromptTokens,
      toolsCount: tools.length,
      toolsJsonChars,
      directToolsTokens,
      directTotalTokens,
      largestTools: perTool.slice(0, args.verbose ? 5 : 0),
      serverInfo: probe.serverInfo,
      error: probe.error,
      notes,
    });
  }

  // Keep config order; extras appended in insertion order (Map preserves it).
  const enabledRows = rows.filter((r) => r.enabled);
  const enabledOk = enabledRows.filter((r) => r.probed && !r.error);
  const summary = {
    total: rows.length,
    enabled: enabledRows.length,
    enabledPromptTokens: enabledOk.reduce(
      (s, r) => s + (r.codemode ? r.codeModePromptTokens : r.directTotalTokens),
      0,
    ),
    enabledCodeModePromptTokens: enabledOk.reduce((s, r) => s + r.codeModePromptTokens, 0),
    enabledDirectTokens: enabledOk.reduce((s, r) => s + r.directTotalTokens, 0),
    enabledTools: enabledOk.reduce((s, r) => s + r.toolsCount, 0),
  };
  return {
    project: args.project,
    configs: files.map((f) => `${f.scope}: ${displayPath(f.path)}`),
    warnings,
    rows,
    summary,
  };
}

function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

function renderMarkdown(data: Awaited<ReturnType<typeof measure>>, args: Args): string {
  const lines: string[] = [];
  lines.push(`## MCP context cost — ${data.project}`);
  lines.push("");
  lines.push(`Configs: ${data.configs.length ? data.configs.join("; ") : "(none)"}`);
  lines.push(
    "Estimator: OpenCode prompt estimator (text chars/4; tool JSON chars/3.5). " +
      "In Code Mode (default) only the server's instructions block + one catalog line enter the prompt; " +
      "tool schemas behind `search` are on demand. `codemode:false` exposes every schema directly.",
  );
  lines.push("");
  lines.push(
    "| Server | Source | State | Tools | Instr chars | Code Mode prompt tok | Direct tool schemas tok | `codemode:false` total tok | Notes |",
  );
  lines.push("| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |");
  for (const r of data.rows) {
    const state = `${r.enabled ? "enabled" : "disabled"}${r.probed ? "" : " (not probed)"}`;
    const ok = r.probed && !r.error;
    const tools = ok ? fmt(r.toolsCount) : "—";
    const instr = ok ? fmt(r.instructionsChars) : "—";
    const codeMode = ok ? fmt(r.codeModePromptTokens) : "—";
    const directTools = ok ? fmt(r.directToolsTokens) : "—";
    const directTotal = ok ? fmt(r.directTotalTokens) : "—";
    const notes = [r.kind, ...r.notes].join("; ");
    lines.push(
      `| ${r.name} | ${r.source} | ${state} | ${tools} | ${instr} | ${codeMode} | ${directTools} | ${directTotal} | ${notes} |`,
    );
  }
  if (data.warnings.length) {
    lines.push("");
    lines.push("Warnings:");
    for (const w of data.warnings) lines.push(`- ${w}`);
  }
  lines.push("");
  lines.push(
    `**Enabled now:** ${data.summary.enabled} server(s), ${data.summary.enabledTools} tools, ` +
      `~${fmt(data.summary.enabledPromptTokens)} prompt tokens (Code Mode servers: instructions + catalog lines; ` +
      `any \`codemode:false\` server: its direct total). ` +
      `Tool schemas hidden behind Code Mode: ~${fmt(data.summary.enabledDirectTokens)} tokens if all were exposed directly.`,
  );
  const notProbed = data.rows.filter((r) => !r.probed).map((r) => r.name);
  if (notProbed.length) {
    lines.push(
      `**Disabled / not probed:** ${notProbed.join(", ")} — zero cost while disabled; rerun with \`--all\` to measure their cost if enabled.`,
    );
  }
  const failedEnabled = data.rows.filter((r) => r.enabled && r.error).map((r) => r.name);
  if (failedEnabled.length) {
    lines.push(`**Could not probe enabled server(s):** ${failedEnabled.join(", ")} — their cost is unknown; see Notes.`);
  }
  if (args.verbose) {
    for (const r of data.rows) {
      if (!r.largestTools.length) continue;
      lines.push("");
      lines.push(`Largest tools — ${r.name}: ${r.largestTools.map((t) => `${t.name} (${fmt(t.chars)} ch / ~${fmt(t.tokens)} tok)`).join(", ")}`);
    }
  }
  return lines.join("\n");
}

async function main() {
  let args: Args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (err: any) {
    console.error(err?.message ?? String(err));
    console.error(usage());
    process.exit(2);
  }
  if (args.help) {
    console.log(usage());
    return;
  }
  const data = await measure(args);
  if (args.json) {
    console.log(JSON.stringify(data, null, 2));
  } else {
    console.log(renderMarkdown(data, args));
  }
}

await main();
