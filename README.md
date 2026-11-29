# FlowKal

A Hebrew-first RTL business automation studio. The release includes eight public pages, a deterministic lead handling simulation, two business calculators, and short inquiry and quote forms.

## Run locally

Use Node.js 22 or 24. Install dependencies with `npm ci`, then run `npm run dev` and open [localhost:3000](http://localhost:3000). The website runs in preview mode with the default configuration.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright runs against the production build on two loopback ports. It mocks configured form responses locally and takes screenshots at 320, 390, 768 and 1440 pixels. Screenshots and traces are under `test-results/`. An existing compatible Chromium can be selected with `PLAYWRIGHT_CHROMIUM_EXECUTABLE`. Unit tests use synthetic data and mock the delivery transport.

## Configuration

Copy `.env.example` to `.env.local` if needed. The following settings are optional for preview.

- `FLOWKAL_SITE_URL` is the verified HTTPS public origin. Set `FLOWKAL_INDEXABLE=true` only for an approved production site. Vercel previews stay noindex. The sitemap and canonical URLs use the verified origin.
- `FLOWKAL_WHATSAPP` is a verified number in E.164 format with the leading plus sign. The WhatsApp links appear only when it is configured.
- Lead delivery requires `FLOWKAL_LEAD_WEBHOOK`, `FLOWKAL_REDIS_URL` and `FLOWKAL_REDIS_TOKEN`. Use an HTTPS Make/n8n webhook and an HTTPS Upstash-compatible Redis REST endpoint. `FLOWKAL_LEAD_TOKEN` optionally authenticates the webhook using a bearer token. Keep the secrets server-side.
- Configure the webhook to respond with a 2xx status and JSON `{"accepted":true}` only after it has accepted the lead. Rate limiting uses five valid attempts per ten-minute window per Vercel-supplied client IP. Other hosts use a conservative shared bucket. The handler rejects redirects, cross-origin posts and oversized requests. Neither form logs personal data.
- Calculations run in the browser. The summary stays in the current tab’s draft after the visitor chooses to add it. The visitor can remove it before sending.

## Review before launch

The vector marks under `public/brand/` and favicon are drafts inspired by the supplied neon artwork. The preview uses qualitative professional experience wording. Before launch, approve the logo, public experience wording, verified contact details, privacy and accessibility arrangements, and test the live lead workflow with the owner. Durable lead storage and deduplication should be handled by the configured delivery workflow if required. See [ROADMAP.md](ROADMAP.md) for the full launch gate.
