# Aarav Automations — v3 Flagship 3D AR Interactive Showcase

Zero-framework luxury dark-editorial 3D AR agency website built with pure HTML5, CSS3, ES2022 JS, **raw WebGL 1.0 PBR/ACES shaders** (no Three.js), and procedural **Web Audio API** synthesis.

## Files
- `index.html` — Showcase sections, isometric map, live simulator, gallery lightbox, 3D holographic card forge, ROI calculator, offer ladder, FAQ accordion, JSON-LD structured data, booking modal, and on-site checkout modal.
- `styles.css` — Master obsidian-glass design system with 3 live lighting moods (`violet`, `overdrive`, `eclipse`), responsive breakpoints (`1080/860/600/340px`), FAQ, checkout, and legal page styling.
- `ar-engine.js` — Real WebGL 1.0 engine powering `#ar-bg-canvas` (animated 27-cubie 3×3×3 Kinetic Rubik, Iron Matrix, AR Hologram, Prism Vortex), `#hero-3d-canvas` (4 presets + drag inertia + click surge), and `#specimen-3d-canvas`.
- `audio-engine.js` — Procedural 2.8s hall-reverb ambient chord synth (`Dm9 → Bbmaj7 → Fmaj9 → Cadd9`) + UI click & simulator pings.
- `app.js` — Interactive controller & `CONFIG` block (`n8nWebhookUrl`, `socials`, and `payments`).
- `robots.txt` / `llms.txt` / `sitemap.xml` — Search engine & AI crawler (ChatGPT Search, Perplexity, Claude, Gemini) discovery files.
- `privacy.html` / `terms.html` / `refund-policy.html` — KYC-ready legal compliance pages (Indian IT Act / DPDP, 18% GST vs 0% LUT export, 5–7 business day refunds).
- `assets/` — Bespoke dark-editorial studio renders for the gallery & WebGL fallback.

## Enabling Live Payments (3 Steps)
Open `app.js` and paste your live hosted Payment Links from **Dodo Payments**, **Razorpay**, or **Stripe** into `CONFIG.payments`:
1. `pilot:    { usd: "https://...", inr: "https://..." }`
2. `build:    { usd: "https://...", inr: "https://..." }`
3. `retainer: { usd: "https://...", inr: "https://..." }`

While left blank, `#checkoutModal` automatically runs in **Sandbox Preview Mode** and offers an instant WhatsApp invoice fallback (`PAY-XXXX`).

## Hosting
Connected directly to **GitHub (`aaravcode-001/aarav-automations-agency`)** → auto-deploys live on **Cloudflare**.
