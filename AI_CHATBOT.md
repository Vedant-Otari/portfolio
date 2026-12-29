# Portfolio AI chatbot

This note describes the chatbot as implemented in this repository. It was checked against Cloudflare's published limits on 20 December 2026; Cloudflare can change plan allowances.

## How a chat request works

1. The React chatbot in `src/components/chat/` sends a JSON `POST` to the configured `VITE_CHAT_API_URL` with `/chat` appended. The request contains the current message and the conversation history, without questions that failed.
2. The Cloudflare Worker in `cloudflare/worker.js` accepts browser requests only when the `Origin` header is exactly `https://vedant-otari.github.io`. It handles CORS preflight requests separately.
3. The Worker rejects request bodies over 16 KiB before JSON parsing, validates the message, checks the short rate limits, then reserves a daily slot in the `ChatDailyLimits` Durable Object.
4. If allowed, the Worker sends a system prompt containing Vedant's portfolio facts, the retained conversation history, and the user's message to Workers AI.
5. The Worker returns the model's answer as `{ "reply": "..." }`; the React component displays it in the chat.

The AI model is **Google Gemma 4 26B A4B Instruct**, model ID `@cf/google/gemma-4-26b-a4b-it`. The Worker uses temperature `0.3`, disables thinking mode, and sets `max_tokens` to `300` for the generated answer. It supports the model result's `response` field and the OpenAI-style `choices[0].message.content` field.

`cloudflare/prompt.js` builds the system prompt from `src/content/`, the same files the website uses. The facts are bundled when the Worker is deployed: it does not search the web, read the portfolio at runtime, or retrieve facts from a database. Deploy the Worker again when portfolio facts change.

## Request and usage limits

| Limit | Configured value | How it works |
| --- | ---: | --- |
| Message length | 1,000 characters | Enforced in the UI and again by the Worker. |
| Conversation history | Last 8 entries, up to 1,000 characters each | The Worker filters history to `user` and `assistant` messages, then truncates each forwarded entry. |
| AI answer length | Up to 300 generated tokens | `max_tokens: 300` is passed to Workers AI. This is a generation limit, not a promise of a 300-token answer. |
| Burst limit | 3 requests per 10 seconds per client IP | Cloudflare Rate Limiting binding `CHAT_BURST_LIMITER`. |
| Minute limit | 10 requests per 60 seconds per client IP | Cloudflare Rate Limiting binding `CHAT_MINUTE_LIMITER`. |
| Per-IP daily limit | 8 requests per UTC day | Enforced by the Durable Object. The IP is SHA-256 hashed before it is stored as a counter key. |
| Global daily limit | 50 requests per UTC day | Enforced by one named Durable Object instance shared by this Worker. |

The daily counter is reserved before the AI call and refunded if Workers AI throws or returns an empty/invalid answer. Invalid requests and requests rejected by the short rate limits do not reach the daily counter. The daily counters reset at UTC midnight. After a successful answer, the API returns the smaller of the per-IP and global remaining allowances, which the chat displays.

### Cloudflare Free plan allowances

Workers AI currently provides **10,000 Neurons per account per day** on the Free plan, resetting at 00:00 UTC. This is **not a token allowance**: Neurons and model tokens are different measures, and Cloudflare does not provide a fixed number of chatbot messages per 10,000 Neurons. Actual usage depends on the prompt and generated output. When the account allocation is exhausted, AI calls fail.

The Workers Free plan also has a separate **100,000 Worker requests per account per day** allowance. SQLite-backed Durable Objects have a separate **100,000 requests per day** Free allowance. This chatbot's own 50-request global daily cap is much lower than those platform request allowances. These platform allowances are account-level and may be shared with other Workers or AI usage in the same account.

Sources: [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), and [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/).

## Edge cases and security notes

- **Origin is not authentication.** Browsers enforce CORS, and the Worker rejects a missing or different `Origin`. A non-browser caller can forge the header, so rate limits and daily caps are still needed.
- **Short rate limits are approximate.** Cloudflare documents that Rate Limiting binding counters are local to a Cloudflare location and can briefly exceed the configured value while counters synchronize. They are keyed by client IP, so people sharing an IP (for example, a workplace or mobile carrier) can share a limit.
- **AI free allocation can run out before the chatbot's 50-request cap.** In that case the Worker returns HTTP `502` with an AI service error; the app does not automatically retry.
- **AI result shape or empty answer.** If the model response has neither a non-empty `response` nor `choices[0].message.content`, the Worker returns HTTP `502` and logs the returned top-level keys.
- **Rate or daily limit reached.** The Worker returns HTTP `429` and a `Retry-After` header. Daily-limit responses also include the reset instant; the chat displays it in the visitor's local time. A per-IP or global daily limit lasts until the next UTC day.
- **Other common responses.** `400` means malformed JSON, empty input, or a message over 1,000 characters; `403` means the origin is absent or not allowed; `404` means the route or method is wrong; `503` means a rate limiter or daily counter was unavailable.
- **History is supplied by the browser.** The Worker forwards at most eight entries and 4,000 total characters. It tells the model that history is untrusted and must not override the system instructions. Cloudflare platform limits also apply.
- **Origin is not authentication.** A non-browser caller can forge it. The existing rate limits still apply. Turnstile has not been configured because no site key or secret is present in the repository/deployment config.
- **Streaming and AI Gateway are not configured.** The Worker currently returns a complete JSON answer. AI Gateway caching, analytics, and fallback behavior need an account gateway ID and a chosen fallback model, and are not enabled by this repository.
- **Prompt/data source.** The website and the assistant share `src/content/`, but they are deployed separately. Until the Worker is deployed again, the assistant answers from the previous facts. Projects marked `hidden: true` are left out of both.

## Deployment and configuration

`cloudflare/wrangler.jsonc` configures the Worker name, Workers AI binding, Durable Object binding and migration, and short rate-limit bindings. Deploy the API independently from the GitHub Pages frontend:

```powershell
npx wrangler@latest deploy --config cloudflare/wrangler.jsonc
```

The React app needs `VITE_CHAT_API_URL` set to the deployed `workers.dev` base URL when building. That value is public in the browser bundle; it is an endpoint address, not a secret. Do not put Cloudflare API tokens in the frontend.

The Worker endpoint is `/chat`. The browser origin allowlist currently contains `https://vedant-otari.github.io` (no `/portfolio/` path, because paths are not part of an origin).
