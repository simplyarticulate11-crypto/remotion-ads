# Remotion video ads

Programmatic video ads written in React with [Remotion](https://www.remotion.dev) 4.0.549.

## Setup
```bash
npm install
npm run dev            # opens Remotion Studio to preview and tweak
npm run render         # renders out/ad-square.mp4   (1080x1080, 6s, 30fps)
npm run render:vertical# renders out/ad-vertical.mp4 (1080x1920, Reels/TikTok/Shorts)
npm run still          # renders a thumbnail PNG
```

## Reels / TikTok campaign (9:16)
`src/reel/Reel.tsx` is a reusable 1080x1920 reel: punch-in hook, kinetic caption beats, animated end card,
progress bar and voice waveform, with text kept inside the TikTok/Reels safe zone.
Concepts live in `src/reel/concepts.ts` (one composition each, `Reel-<Name>`). Wrap a word in `*stars*` to highlight it.
Put a logo or voiceover in `public/` and set `brand.logo` / `voiceover`. Duration is computed from the beats.

```bash
npx remotion render Reel-UmCounter out/um-counter.mp4
```

## Customising an ad
Edit `adSchemaDefaults` in `src/Ad.tsx`, or pass props at render time:
```bash
npx remotion render AdSquare out/spring-sale.mp4 \
  --props='{"headline":"Spring sale","subhead":"30% off everything","cta":"Shop now","brandColor":"#0b3d2e","accentColor":"#f5b700"}'
```

## Files
- `src/Root.tsx` registers the compositions (sizes, fps, duration)
- `src/Ad.tsx` the animated ad (headline word-by-word spring, subhead fade, CTA pop)
- `remotion.config.ts` render defaults

Note: Remotion downloads its own headless Chrome on first render. If that's blocked, pass `--browser-executable=/path/to/chrome`.
Remotion is free for individuals and companies of up to 3 people; larger companies need a license (see remotion.dev/license).

## Claude Code skills
Remotion's official agent skills (from `remotion-dev/skills`) are committed in `.agents/skills/`, linked into `.claude/skills/` for Claude Code. Open Claude Code in this folder and use `/remotion-best-practices`, `/remotion-captions`, `/remotion-render`, etc. To update them, run `npx remotion skills add` again (or `/remotion-upgrade`).
