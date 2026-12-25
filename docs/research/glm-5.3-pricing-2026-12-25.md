# GLM 5.3 pricing: Hetzner vs OpenRouter vs opencode-go (2026-12-25)

> **Record.** Price comparison requested on 2026-12-25, reviewed in Plannotator
> the same day. No config change.

Snapshot 2026-12-25. Rates per 1M tokens, excl. VAT. Hetzner quotes EUR;
USD converted at **1.0695 USD/EUR** (ECB 2026-12-24). All prices checked against
the providers' live pages/APIs, not the local `~/.cache/opencode/models-dev.json`
snapshot — see catalogue drift below.

## Like-for-like rates

| Model / provider | Input | Cache read | Output |
|---|---:|---:|---:|
| **GLM 5.3** — Hetzner `zai-org/GLM-5.3` | €0.63 → $0.674 | €0.158 → $0.169 | €2.52 → $2.695 |
| **GLM 5.3** — OpenRouter `z-ai/glm-5.3` (default: DeepInfra) | $0.45 | $0 | $2.00 |
| **GLM 5.3** — opencode-go `glm-5.3` | $1.40 | $0.26 | $4.40 |
| **GLM 5.3 Flash** — Hetzner `zai-org/GLM-5.3-Flash` | €0.10 → $0.107 | €0.025 → $0.027 | €0.40 → $0.428 |
| **GLM 5.3 Flash** — OpenRouter `z-ai/glm-5.3-flash` (default: Fireworks Spot) | $0.075 | $0.015 | $0.25 |
| **GLM 5.3 Flash** — opencode-go `glm-5.3-flash` | $0.15 | $0.03 | $0.50 |

Hetzner's cached-input rate is 25% of its input rate for both GLM models
(`0.158/0.63`, `0.025/0.10`); opencode-go's is 18.6% / 20%. OpenRouter's
default listing for `z-ai/glm-5.3` reports `input_cache_read: 0` (no cache
discount on that route), while Flash reports $0.015.

## Extra variants

- **OpenRouter** (dynamic per-provider routing, no markup over provider price):
  `glm-5.3-flashx` 0.37 / 0.075 / 1.25; `glm-5.3-prime` 1.68 / 0.336 / 5.28;
  `glm-5.3:tee` 1.80 / 0.45 / 5.75; `glm-5.3-flash:tee` 0.08 / 0.012 / 0.50;
  batch `glm-5.3:batch` 0.28 / 0.061 / 1.249 and
  `glm-5.3-flash:batch` 0.023 / 0.009 / 0.068; `glm-5.3:free` $0 (marked
  deprecated in the local catalogue). The provider range for `z-ai/glm-5.3` is
  **$0.0698–$2.10 input, $0.80–$6.60 output** (Relace cheapest; Z.ai, Fireworks,
  Together, SambaNova, Nebius at 1.40/4.40 match opencode-go's rate); for
  `z-ai/glm-5.3-flash` it is **$0.0375–$0.40 input**. Default routing is not
  necessarily the cheapest provider.
- **opencode-go**: `glm-5.3-fast` 2.80 / 0.52 / 8.80 — same canonical
  `zhipuai/glm-5.3`, faster routing tier (released 2026-12-20).
- **Hetzner**: only the two GLM variants above; both NVFP4, 1,048,576 context,
  `reasoning_effort` `low`/`high`/`max` (default `max`), Flash is the only
  vision model on the platform.

## Effective cost per agent turn

Workload: 4.6k fresh input + 189k cache-read + 0.64k output (~194k tokens; a
cache-heavy coding-agent turn, using the orchestrator's measured token mix).

| Option | $/turn | vs Hetzner GLM 5.3 | No-cache turn (5.24k tok) |
|---|---:|---:|---:|
| OpenRouter `glm-5.3:batch` | $0.0136 | 0.37x | — |
| OpenRouter `glm-5.3` (default) | $0.00335 | **0.09x** | $0.00335 |
| OpenRouter `glm-5.3` (Relace) | $0.00117* | 0.03x | $0.00117 |
| **Hetzner GLM 5.3** | **$0.03676** | 1.00x | $0.00482 |
| opencode-go `glm-5.3` | $0.05840 | 1.59x | $0.00926 |
| OpenRouter `glm-5.3-flash` (default) | $0.00334 | 0.09x | $0.00051 |
| Hetzner GLM 5.3 Flash | $0.00582 | 0.16x | $0.00077 |
| opencode-go `glm-5.3-flash` | $0.00668 | 0.18x | $0.00101 |

*Relace's cache-read rate is not shown in OpenRouter's summary; computed with
its input rate.

## Takeaways

1. **Full GLM 5.3**: Hetzner is ~11x pricier than OpenRouter's default route on
   cache-heavy turns (and ~1.4x on fresh-context turns), but ~1.6x cheaper than
   opencode-go. Its 25% cached-input discount helps, but output (€2.52/M) is
   the dominant term on a reasoning-heavy turn.
2. **Flash**: all three are within ~2x — Hetzner ~1.7x OpenRouter's default
   route and ~13% below opencode-go.
3. **Hetzner billing**: EUR excl. VAT, billed in EUR or USD depending on account
   currency; Romanian VAT (19%) applies unless reverse-charge with a valid VAT
   ID. Each monthly invoice line item (model × token type × Inference Token) is
   rounded **up** to €0.01 with a €0.01 minimum, which distorts tiny test
   volumes.
4. **Catalogue drift**: `~/.cache/opencode/models-dev.json` (2026-12-23) has
   stale rates — Hetzner $0.74 / $0.186 / $2.97 (implying 1.1746 USD/EUR rather
   than today's 1.0695) and OpenRouter $0.0774 / $1.554 / $0.0765 for GLM 5.3,
   $0.11 / $0.60 / $0.02 for Flash. `scripts/lane-rates.ts` reads that cache,
   so its Hetzner/OpenRouter figures will be off until the cache refreshes.
5. **Non-price differences**: Hetzner = EU-only hosting, zero data retention,
   no training, prompt caching always on, €1–€20,000 monthly cap per Inference
   Token (default €10), 100 RPM per model per token, OpenAI/Anthropic-compatible
   endpoints. opencode-go = `zdr: true`, `training: false`, monthly usage
   quotas (go 200 / go-plus 400 for `glm-5.3`; 60/180 for Flash; 20/80 for
   Fast). OpenRouter = 40+ providers for GLM 5.3, no markup, EU in-region
   routing available on Business/Enterprise.

## Sources (all read 2026-12-25)

- [Hetzner AI Inference API pricing](https://www.hetzner.com/ai/inference-api/)
- [Hetzner Models and Licences](https://docs.hetzner.com/ai/inference-api/models/models-and-licences/)
- [Hetzner Billing for Inference API](https://docs.hetzner.com/ai/inference-api/billing/)
- [`GET https://openrouter.ai/api/v1/models`](https://openrouter.ai/api/v1/models),
  [GLM 5.3 model page](https://openrouter.ai/z-ai/glm-5.3),
  [GLM 5.3 Flash model page](https://openrouter.ai/z-ai/glm-5.3-flash)
- [`GET https://opencode.ai/inference/go/openai/v1/models`](https://opencode.ai/inference/go/openai/v1/models)
- [`https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD`](https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD) (1.0695, date 2026-12-24)
- `~/.cache/opencode/models-dev.json` (2026-12-23)
