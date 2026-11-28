# Lively UI kit (RR-421)

This kit is the bold, lively look first used by AlmiDET. It is built to be reused by every AlmiWorld product.

## What is in it

| File | What it is |
|---|---|
| `lively.css` | The mechanics: type scale (`lv-h1`…), section tones (`lv-tone-deep/brand/soft/paper`), big buttons with a hover lift (`lv-btn-primary`), cards (`lv-card lv-lift`), on-scroll reveal, a gauge and ring that fill, a dotted line that draws itself, a tab slide, the rotating word, and a sticky mobile CTA. **With `prefers-reduced-motion: reduce`, nothing moves.** |
| `theme.almidet.css` | AlmiDET's tokens (`--lv-*`): colours, radius, shadows, motion timing. **This is the only file a product changes.** |
| `tokens.ts` | Every text/background pair the kit paints. `scripts/gates/lively-contrast.mjs` checks each pair for WCAG AA against the theme file. |
| `icons.tsx` | Original inline SVG icons: four large skill icons (headphones, microphone, open book, pen) and small icons for cards and steps. |
| `Reveal.tsx` | Fade/slide in on scroll. It uses IntersectionObserver and no library. Nothing is hidden without JavaScript or above the fold. |
| `LiveGauge.tsx` | A half-circle gauge that shows a **range** and fills when seen. |
| `ProgressRing.tsx` | A ring for a real count that fills when seen. |
| `blocks.tsx` | Server components: `CtaLink`, `HeroBlock`, `Section`, `Steps`, `BenefitCard`, `SkillCard`. |
| `client.tsx` | `StickyCta`, `WelcomeBanner` (the learner's own target and days left, else a prompt), `RotatingWord`. |

## How another product reuses it

1. Copy `src/lively/` into the product.
2. Write `theme.<product>.css` with the same `--lv-*` names, and import it after `lively.css` in `globals.css`.
3. Run `node scripts/gates/lively-contrast.mjs`. Every pair must pass WCAG AA.
4. Change only the copy and the data passed to the components.

## Rules

- Never pass an invented number to a component.
- With no data, the gauge, ring and cards show an empty state.
