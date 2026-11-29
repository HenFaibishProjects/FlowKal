# FlowKal — instructions for coding agents

## Read first
Read PRODUCT_SPEC.md, DESIGN_SYSTEM.md, CONTENT_HE.md, ARCHITECTURE.md and ROADMAP.md before implementing. These are the product baseline; preserve decisions unless the owner explicitly changes them. Update affected docs when decisions change.

## Non-negotiables
- Brand: FlowKal (פלואוקל). Official tagline: "כי לנהל עסק צריך להיות קל". Hero headline: "עסק חכם מתחיל בקליק."
- Originality, magic, simplicity. The product is a premium Hebrew-first business automation studio, not a generic AI/SaaS landing template. Avoid robot stock art, generic neon card walls, excessive glassmorphism, fake stats and generic copy.
- All visitor-facing copy, forms, errors, metadata, simulations and accessibility labels in natural Israeli Hebrew. Brand and actual product names may remain in original spelling. Set lang=he and dir=rtl; use logical CSS properties; isolate LTR identifiers when needed.
- Mobile-first, keyboard accessible, visible focus, sufficient contrast, reduced-motion alternative, no horizontal overflow. No scroll hijacking, autoplay audio or mandatory games.
- No public price list, fictitious customers/testimonials, fabricated outcomes or false lead-submission success. Examples clearly labeled as simulations. The 15 years of experience refers to professional high-tech experience (confirm exact public wording before launch), never studio age or automation tenure.
- Do not invent phone, WhatsApp, email, domain, credentials or customer records. Use environment configuration, never commit secrets. No external transmission of demo inputs by default.
- Build a maintainable TypeScript project; keep business calculations pure and tested. Prefer the simplest technology that delivers the intended experience; no unnecessary backend.
- Before reporting completion run lint, typecheck, unit tests and production build; run browser checks at mobile and desktop widths, report actual results and any limitations. Don't claim deployment or real integrations unless verified.
- Use a feature branch from main and open a PR for review; do not merge or publish without owner approval. No destructive changes.
