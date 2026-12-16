# Landing Page

The marketing landing page lives alongside the dashboard as a separate static entry. It shares the dashboard's "Clean Commerce" design tokens and theme preference (`localStorage['acg-theme']`) but touches **no dashboard source files** — `index.html` and everything under `src/` remain the untouched app.

## Files

| Path | Purpose |
|---|---|
| `dashboard/landing.html` | Landing entry (semantic HTML, no app bundle) |
| `dashboard/public/landing/landing.css` | Design tokens, layout, motion, light/dark themes |
| `dashboard/public/landing/landing.js` | Theme toggle, reveal-on-scroll, failure scenario tabs, rotating copy, count-up stats |
| `dashboard/public/landing/*.png`, `*.jpg` | Real product screenshots + video poster |
| `dashboard/public/landing/demo-clip.mp4` | 24s compressed, muted clip (~460 KB) cut from `assets/Demo 2 Agentic Commerce Gateway.mp4` |

Additive config only:
- `dashboard/vite.config.js` — second Rollup input for `landing.html`.
- `dashboard/vercel.json` — `/` redirects to `/landing`; `/landing` serves `landing.html`; everything else still falls through to the existing dashboard (`index.html`).

## Routes

| Environment | Landing | Existing dashboard |
|---|---|---|
| Vercel | `/` → `/landing` | `/app` (also `/index.html`) |
| Local dev | `http://localhost:5173/landing.html` | `http://localhost:5173/` |

"Open live demo" CTAs on the landing point to `/app` (Vercel rewrite; Vite dev SPA fallback in local dev).

## Landing sections

1. Nav — brand, section links, test-mode/live-ready chip, theme toggle, live-demo CTA, animated "built by Sanket" signature.
2. Hero — *"AI buyers can shop. They can't touch the money."* + real dashboard screenshot + proof pills.
3. 30-second transaction — ten steps from biryani prompt to offline proof (rotating copy: buyers send IDs only).
4. Today vs With ACG — problem framing + pull-quote.
5. Trust boundary — Reasoning → Trust boundary → Deterministic control plane → Evidence plane.
6. Safety — C-1 Amount Binding, C-2 Terminal State, C-3 Finalizer Guard, re-validation ladder, gates, error codes.
7. Failure is a feature — interactive tabs: stock-out (*Razorpay was never called*), over-limit, pending/reconciliation.
8. Proof, not promises — signed artifact chain, hash-chained audit, offline verifier output, manifest snippet, honest scope note.
9. Bring your own buyer — AI Buyer, Buyer-B (10/10), Unknown Buyer (3/3, zero imports), public endpoints.
10. Inside the product — real screenshots + compressed demo clip.
11. Scoreboard & scope — animated counts + what ACG is / isn't.
12. Final CTA + footer — thesis, links, test-mode + AP2-inspired fine print, signature.

## Copy rules

- No hackathon framing.
- Payments: the demo runs **Razorpay test mode**; the same deterministic boundary is built for live money. Never imply this deployment moves real money.
- Honesty: "AP2-inspired, not full AP2 compliance", reference implementation, no ACP/AP2 production compliance claims.
- Keep highlights short and concrete.

## Regenerating the demo clip

Requires `ffmpeg` (e.g. `python -m pip install imageio-ffmpeg`). From the repo root:

```powershell
$ff = python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"
& $ff -hide_banner -y -ss 38 -t 24 -i "assets\Demo 2 Agentic Commerce Gateway.mp4" `
  -vf "scale=1280:-2,fps=24" -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p `
  -movflags +faststart -an dashboard\public\landing\demo-clip.mp4
& $ff -hide_banner -y -ss 50 -i "assets\Demo 2 Agentic Commerce Gateway.mp4" `
  -vf "scale=1280:-2" -frames:v 1 -q:v 3 dashboard\public\landing\demo-poster.jpg
```

The large LFS masters in `assets/` are never shipped in the landing page bundle.

## Verification

- `npm run build` in `dashboard/` emits both `dist/index.html` (existing app) and `dist/landing.html` + `dist/landing/*`.
- `npm test` in `dashboard/` still passes the existing 26 payment-truth tests.
- Landing works without JS for reading (motion/reveals are progressive; `prefers-reduced-motion` disables animation).
- Theme toggle persists across landing and dashboard via `acg-theme`.
