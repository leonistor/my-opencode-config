# Oracle model options — architecture/planning and research synthesis (2026-12-13)

> **Decision (2026-12-13):** owner picked the free Go test — `opencode-go/kimi-k3.1-pro @ high`, wired in both `opencode-go` and `go-peak`. No new subscription. See `../oh-my-opencode-slim-models.md` § Decision log.

**Bottom line**

- The oracle is currently the **weakest reasoning lane in the fleet**: Go serves the **April 2026** `deepseek-v4-pro` (release date 2026-04-24), while the orchestrator is on the October `deepseek-v4.1-flash`. On GPQA Diamond the April V4 Pro measures **53–75** depending on the provider endpoint; V4.1 Flash measures **91–92**. The nearest AA-scored V4 Pro release (the August 0813 update) is **23.1** on AA v5.0.2, below V4.1 Flash's **32.4**. The oracle is on an older generation than the daily driver, which matches the depth gap you describe.
- The cheapest real upgrade is **inside Go Plus**: `kimi-k3.1-pro @ high` scores **46.6** (2× the current lane) and would add about **+13 points** to the monthly Go meter at the recent pace. `minimax-m4` is the same score for about **+4 points**; `gemini-4-argon` is the best Go model (**50.5**) but would consume about **82% of its own $60 limit**, which is not quota-safe at the current burn.
- If you want ChatGPT/Claude-class depth, **ChatGPT Plus ($20)** is the best balance: `gpt-6.1-sol` scores **54.7**, has published 5-hour message ranges, and connects natively to OpenCode with no extra install. **Claude Pro ($20, $17 annual)** has the higher ceiling (`opus-5.5`, **59.1**) but no published quota and a weekly cap shared with Claude chat/Claude Code.
- **Copilot Pro ($10)** is not a full lane: its ~$15/month credit pool covers only 20–40% of the measured oracle volume on a Sol/Opus-class model. **Google AI Pro ($20) is not supported** by OpenCode (only AI Ultra or a Gemini API key); **Meta** has no consumer subscription that OpenCode can use as a provider.

## What I measured

From `session_message`, provider `opencode-go`, agent `oracle`:

| Window | Turns | Fresh input/turn | Output + reasoning/turn | Cache read/turn |
| --- | ---: | ---: | ---: | ---: |
| Last 30 days | 548 | 6,219 | 1,119 | 66,465 |
| Last 7 days | 190 (~814/month pace) | 6,052 | 1,083 | 55,576 |

- Current model: `deepseek-v4-pro @ max`; **17.5%** of oracle turns land inside Go's 2× DeepSeek peak windows.
- At Go rates the lane costs about **$7.5/month** at the recent pace, roughly **12% of its $60 monthly limit**.
- Live Go Plus meter today (2026-12-13): **5h 0% · weekly 28% · monthly 26%**, monthly resets **2026-12-26 06:11**. The oracle is a meaningful but not dominant share of the meter; the monthly window has 13 days left.
- The oracle is only ~4% of the orchestrator's turn count (548 vs 14,126 over 30 days). Upgrading it is affordable in absolute terms; the constraint is the per-model Go limit, not the total volume.

**Capability reference (AA Intelligence Index v5.0.2, snapshot 2026-12-12; higher is better):**

| Model | AA | GPQA Diamond | Context | Where it is available |
| --- | ---: | ---: | ---: | --- |
| DeepSeek V4 Pro (current, April 0423) | 23.1\* | 53–75 | 1M | Go |
| DeepSeek V4.1 Flash | 32.4 | 91–92 | 1M | Go |
| GPT-6 Luna | 27.9 | — | 1.05M | Go |
| Claude Haiku 5.5 | 36.5 | — | 1M | Go |
| Grok 4.7 | 35.4 | 91 | 500k | Go |
| Step 5 | 40.4 | — | 1M | Go |
| GLM-5.4 | 41.7 | — | 1M | Go |
| Qwen4 Max | 42.8 | — | 1M | Go |
| Kimi K3.1 Pro | 46.6 | 93 | 1M | Go, Console, OpenRouter |
| MiniMax M4 | 46.7 | — | 1M | Go |
| Gemini 4 Argon | 50.5 | 96.5 | 1M | Go, Copilot, Console |
| Claude Sonnet 5.5 | 54.7 | — | 1M | Claude Pro, Copilot, Console |
| GPT-6.1 Sol | 54.7 | 94 | 1.05M (500k cap in OpenCode) | ChatGPT Plus, Copilot, Console |
| GPT-6.2 Sol | 57.3 | — | 1.05M | Copilot, Console (Plus if offered) |
| Claude Opus 5.5 | 59.1 | 90 | 1M | Claude Pro, Copilot, Console |
| Gemini 4 Carbon | 60.1 | — | 1M | Copilot, Console |
| Gemini 4 Neon | 61.5 | — | 1M | Copilot, Console |
| GPT-6.3 Astra | 64.0 | — | 1.05M | Copilot, Console (credit-heavy) |

GPQA Diamond is included only as a sanity check. It rewards science reasoning and does not track architecture or synthesis; the wide provider spread on the April V4 Pro (53–75) is the clearest example of why it should not drive this decision. \*The AA score is for the August 0813 V4 Pro release; Go serves the April 0423 release, so treat 23.1 as the nearest available proxy, not an exact score for the Go endpoint.

## A. Stay on Go Plus

Priced at Go rates for 814 turns/month (the last-7-day pace), against each model's own Go Plus monthly limit:

| Model | AA | $/month | % of its limit | Δ vs current | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| `deepseek-v4-pro` (current) | 23.1 | 7.5 | 12% | — | In the 2× peak window 17.5% of turns |
| `kimi-k3.1-pro` | 46.6 | 30 | 25% | +13 | 1M ctx, `low\|high\|max`, strongest Go reasoner with a $120 limit |
| `minimax-m4` | 46.7 | 9.6 | 16% | +4 | 1M ctx, wide effort ladder; cheapest way to the same composite |
| `step-5` | 40.4 | 12.9 | 7% | −5 | $180 limited-time limit; lower draw than current, but less proven than Kimi/MiniMax |
| `qwen4-max` | 42.8 | 15.7 | 26% | +14 | 1M ctx; no clear advantage over Kimi/MiniMax |
| `glm-5.4` | 41.7 | 25.2 | 42% | +30 | `glm-5.3` is the same spend at 6% of its $400 limit |
| `gemini-4-argon` | 50.5 | 49.2 | **82%** | +70 | Best Go score, but would put the meter near its ceiling |
| `grok-4.7` | 35.4 | 42.7 | 71% | +59 | Expensive for the score |
| `gpt-6-luna` | 27.9 | 1.5 | 2.5% | −10 | Cheap, but not an upgrade |
| `claude-haiku-5-5` | 36.5 | 1.5 | 2.5% | −10 | Cheap, but not an upgrade |

Reading the table against the live 26% monthly meter:

- **Kimi K3.1 Pro** would take the meter to roughly **39%**; safe, and the best qualitative bet for architecture.
- **MiniMax M4** would take it to roughly **30%**; the quota-safest meaningful upgrade.
- **Gemini 4 Argon** would take it to roughly **96%**; not recommended while the user is explicitly avoiding quota risk.
- Moving the oracle *off* Go (Claude/ChatGPT) would remove the current ~12-point draw, leaving more room for the rest of the fleet.

**Recommendation inside Go:** try `kimi-k3.1-pro @ high` first. It is a genuine 2× capability step, keeps one provider, and is reversible. If the qualitative depth still feels short, move to a subscription.

## B. ChatGPT Plus — $20/month

- **Model:** `gpt-6.1-sol` — AA **54.7**, 1.05M context (OpenCode caps ChatGPT sign-ins at **500k** for GPT-6.1 Sol and newer), strong structured reasoning and tool use; variants include `high`.
- **Quota:** OpenAI publishes **15–160 GPT-6.1 Sol local messages per 5-hour window** on Plus; weekly limits may also apply. From December 2026, OpenAI says ChatGPT and Codex share one token allowance, so heavy ChatGPT chat competes with the oracle. The oracle's recent pace is ~27 turns/day, comfortably inside the 5-hour range; the weekly pool is the number to watch.
- **Cost:** at the measured mix, ~**$37/month of API-equivalent usage**. A $20 subscription is roughly a 1.9× subsidy, so it fits if the shared allowance is mostly available to the oracle.
- **Setup:** `/connect` → **OpenAI** → **Sign in with ChatGPT**. No Claude Code install, no local process. Model list comes from the account; GPT-6.2 Sol may appear, but it is not in OpenAI's published Plus allowance table, so plan on GPT-6.1 Sol.
- **Trade-off:** 4.4 AA points below Opus 5.5, but the most predictable quota and the lowest-friction setup of the subscription routes.

## C. Claude Pro — $20/month ($17/month billed annually)

- **Model:** `claude-agent/opus` — AA **59.1**, 1M context, effort variants (`#high`). Since Claude Code 2.1.280, Opus 5.5 is the default model on Pro.
- **Quota:** Pro includes Opus, with a 5-hour session limit and a weekly limit shared across Claude chat, Claude Code and Cowork. Anthropic publishes **no token or message counts**. One independent measurement (x2v, 2026-11-04, one account, 147 Opus calls) put a Pro week at roughly **$185–320 of API-equivalent Opus usage**; treat that as a rough upper bound, not an Anthropic commitment. The oracle's ~**$75/month** API-equivalent at the recent pace is well inside that bound, but a burst of long synthesis calls can still hit the 5-hour window.
- **Setup:** install **Claude Code 2.1.248+**, run `claude auth login`, then `/connect` → **Claude Agent**. OpenCode runs the local Claude Code process and keeps its own tools and permissions.
- **Trade-off:** the highest ceiling of the $20 plans and the closest to the "Claude depth" you described, but the quota is invisible in OpenCode (Claude's `/usage` is not available there) and is shared with any Claude chat/Claude Code use. Use `high`, not `max`, to stretch it; add Kimi as the fallback.

## D. GitHub Copilot Pro — $10/month

- **Models:** the full Copilot catalog includes GPT-6.1/6.2 Sol, GPT-6.3 Astra, Claude Opus 5.5/Fable, Gemini 4 Argon/Carbon/Neon, Kimi K3 and Grok 4.7.
- **Credits:** Pro includes about **$15/month of GitHub AI Credits** ($10 base + $5 flex; 1 credit = $0.01), and model calls are priced at the same per-token rates as the list. At the measured oracle volume, a Sol-class lane is ~$37/month and an Opus lane ~$75/month — **$15 covers only 20–40%**, so expect top-ups. Pro+ ($39) includes ~$70 of credits and would comfortably cover a Sol lane, but it is outside the requested $10–20.
- **Setup:** `/connect` → **GitHub Copilot** → device flow.
- **Privacy:** individual Copilot plans may use prompts/outputs for model training unless you opt out in GitHub settings.

**Verdict:** a good cheap *trial* or an occasional "deep think" budget, not a full replacement lane at the measured volume.

## E. Rejected or qualified

- **Google AI Pro ($20):** OpenCode supports the **Google AI Ultra** plan ($249) or a **Gemini API key**; Pro is not an eligible sign-in. Gemini 4 Argon remains reachable through Go, but at the quota cost above.
- **Meta:** no consumer Meta subscription that OpenCode can use as a provider. Meta's Muse models reach OpenCode through Go/OpenRouter; **Muse Ember 1.1 Free** is 40.8 AA but limited-time, free-tier terms and 30-day retention.
- **xAI SuperGrok ($30):** over budget; OpenCode uses an xAI API key, not the consumer plan.
- **Z.ai GLM Coding Lite ($18):** includes GLM-5.4 (41.7 AA) with generous credits, but it is not a depth upgrade over Kimi/MiniMax on Go and adds a provider for a family Go already carries.
- **Kimi Plus ($19):** includes K3.1 Pro in Kimi Code, but OpenCode cannot reuse the Kimi membership login; Go already carries K3.1 Pro.
- **Mistral Le Chat Pro / Perplexity Pro:** useful chat/research products, but neither is a model provider OpenCode can use for the oracle.
- **OpenCode Console top-up (already connected):** metered, no subscription, hard cap. At the measured pace: GPT-6.1 Sol ~**$37/month**, Opus 5.5 ~**$75/month**, Kimi K3.1 Pro ~**$30/month**. This is the fallback if a subscription hits its limit, or the way to avoid a new account entirely.

## Recommendation

**Step 1 — free test (this week):** switch the oracle to `opencode-go/kimi-k3.1-pro @ high`. It is **46.6 AA** (2× the current lane), adds about **+13 points** to the Go meter, and answers the real question — whether a non-DeepSeek model closes the depth gap — without a new subscription. If it does, stop here.

**Step 2 — if the depth gap remains, add a subscription.** My pick is **ChatGPT Plus ($20)** for `gpt-6.1-sol @ high`: 54.7 AA, published 5-hour limits, native OpenCode sign-in, and no local Claude Code dependency. It is the best balance of depth and predictable quota for a lane used most days.

**Choose Claude Pro ($20) instead** if you want the highest ceiling and will use the oracle in a few deep sessions rather than daily: Opus 5.5 at 59.1 AA is the strongest model available on a $20 plan, and the oracle is exactly the low-volume, high-value workload it suits. Accept that the quota is unpublished and shared; use `high` effort and keep Kimi as the fallback.

**Do not** use Gemini 4 Argon as the Go replacement at the current burn (82% of its limit), and **do not** expect Copilot Pro's $15 credit pool to carry the lane without top-ups.

## Wiring sketch

```jsonc
// Active preset's oracle — free Go test
"oracle": {
  "model": "opencode-go/kimi-k3.1-pro",
  "variant": "high",
  "skills": ["simplify"],
  "mcps": []
}

// ChatGPT Plus route
"oracle": {
  "model": "openai/gpt-6.1-sol",
  "variant": "high",
  "skills": ["simplify"],
  "mcps": []
}

// Claude Pro route
"oracle": {
  "model": "claude-agent/opus",
  "variant": "high",
  "skills": ["simplify"],
  "mcps": []
}

// Fallback chain: subscription first, Go second
"oracle": {
  "model": [
    { "id": "claude-agent/opus", "variant": "high" },
    { "id": "opencode-go/kimi-k3.1-pro", "variant": "high" }
  ],
  "skills": ["simplify"],
  "mcps": []
}
```

The rest of the fleet stays on the current Go preset; only the oracle changes. Moving the oracle off Go also frees its ~12-point draw on the shared Go meter.

## Sources

- `session_message` in `~/.local/share/opencode/opencode.db`, oracle lane, windows to 2026-12-13; OpenCode Go usage endpoint, read 2026-12-13 (5h 0%, weekly 28%, monthly 26%, reset 2026-12-26).
- OpenCode docs, [Providers](https://opencode.ai/docs/providers) and [Models](https://opencode.ai/docs/models), read 2026-12-13 (ChatGPT sign-in, 500k cap, Claude Agent, Copilot, Google AI Ultra).
- OpenCode docs, [Go](https://opencode.ai/docs/console/go) and [console Go models/limits](https://opencode.ai/console/go), read 2026-12-13 (plan limits, 5h/weekly/monthly windows, model rates and limits).
- OpenCode docs, [Claude Agent](https://opencode.ai/docs/claude-agent), read 2026-12-13.
- OpenAI, [Codex pricing](https://chatgpt.com/codex/pricing) and [ChatGPT/Codex usage limits](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-usage-limits), read 2026-12-13.
- Anthropic, [Claude pricing](https://claude.com/pricing) and [Claude Code with Pro/Max/Ultra](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan), read 2026-12-13.
- GitHub, [Copilot plans](https://github.com/features/copilot/plans) and [Models and pricing](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing), read 2026-12-13.
- Artificial Analysis Intelligence Index v5.0.2, snapshot 2026-12-12 (via [Atlas](https://atlas.village.dev/benchmarks/aa-intelligence-index-v5-0-2) and [theindexofai](https://theindexofai.com/benchmark/aa-intelligence-index)); OpenRouter GPQA Diamond leaderboard, snapshot 2026-12-13.
- x2v, [How much Opus 5.5 does Claude Pro include?](https://aiplans.dev/en/guides/claude-pro-opus-5-5-quota), 2026-11-04 — third-party measurement, used only as an upper-bound sanity check.
- Z.ai [GLM Coding Plan](https://docs.z.ai/devpack/overview) and Kimi [membership pricing](https://www.kimi.ai/help/membership/membership-pricing), read 2026-12-13, for the rejected/qualified alternatives.
