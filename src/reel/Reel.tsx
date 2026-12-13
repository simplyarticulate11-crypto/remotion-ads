import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/**
 * A 9:16 Reels/TikTok ad: hook -> caption beats -> end card.
 * Wrap a word in *asterisks* to highlight it in the accent color.
 */
export type Beat = {
  text: string;
  /** Seconds this beat stays on screen. */
  seconds: number;
  /** Render as a spoken quote in the serif face. */
  quote?: boolean;
  /** Small label above the text, e.g. "TAKE 1" or "ONE THING TO FIX". */
  label?: string;
};

export type Brand = {
  name: string;
  handle: string;
  /** Background base color. */
  bg: string;
  /** Second background color for the gradient. */
  bg2: string;
  /** Main text color. */
  fg: string;
  /** Highlight / CTA color. */
  accent: string;
  /** Accent color for small text/labels on the background. */
  accentText: string;
  /** Text color on top of the accent color. */
  onAccent: string;
  fontFamily: string;
  serifFamily: string;
  /** Color for flagged filler words (~um~). */
  danger: string;
  /** Optional logo file in public/, e.g. "logo.png". */
  logo?: string;
};

export type ReelProps = {
  brand: Brand;
  hook: string;
  hookSeconds: number;
  beats: Beat[];
  cta: string;
  ctaSub: string;
  endSeconds: number;
  /** Optional voiceover file in public/, e.g. "vo/concept1.mp3". */
  voiceover?: string;
  /** Optional background music file in public/, played quietly under the voice. */
  music?: string;
  /** Small persistent tag, e.g. "Demo take" for scripted examples. */
  tag?: string;
  /** Show a running filler-word counter (counts ~tilde~ words). */
  fillerCounter?: boolean;
  /** Word-by-word captions for the voiceover, shown low in the safe zone. */
  captions?: Caption[];
};

export const FPS = 30;

/** Word timings for burned-in captions (same shape as @remotion/captions). */
export type Caption = {text: string; startMs: number; endMs: number};

export const reelDuration = (p: ReelProps) =>
  Math.round(
    (p.hookSeconds + p.beats.reduce((a, b) => a + b.seconds, 0) + p.endSeconds) * FPS,
  );

// Keep text out of the areas TikTok/Reels cover with their own UI.
const SAFE = {top: 220, bottom: 420, left: 80, right: 160};

const Words: React.FC<{
  text: string;
  brand: Brand;
  size: number;
  stagger?: number;
  serif?: boolean;
}> = ({text, brand, size, stagger = 3, serif = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  return (
    <div
      style={{
        fontFamily: serif ? brand.serifFamily : brand.fontFamily,
        fontSize: size,
        fontWeight: serif ? 700 : 900,
        fontStyle: 'normal',
        lineHeight: 1.12,
        letterSpacing: serif ? 0 : -1,
        color: brand.fg,
        textAlign: 'center',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: size * 0.28,
        rowGap: size * 0.1,
      }}
    >
      {(() => {
        // Track *phrase* state across words so multi-word highlights work.
        let on = false;
        return words.map((raw) => {
          const starts = raw.startsWith('*') || raw.startsWith('"*');
          if (starts) on = true;
          const hl = on;
          if (/\*[.,!?"']*$/.test(raw)) on = false;
          const filler = /~/.test(raw);
          return {hl, filler, w: raw.replace(/[*~]/g, '')};
        });
      })().map(({hl, filler, w}, i) => {
        const s = spring({frame: frame - i * stagger, fps, config: {damping: 14, mass: 0.6}});
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: interpolate(s, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'}),
              transform: `translateY(${interpolate(s, [0, 1], [50, 0])}px) scale(${interpolate(s, [0, 1], [0.8, 1])})`,
              color: filler ? brand.danger : hl ? brand.onAccent : brand.fg,
              background: hl ? brand.accent : filler ? `${brand.danger}22` : 'transparent',
              padding: hl || filler ? `0 ${size * 0.15}px` : 0,
              borderRadius: hl || filler ? size * 0.15 : 0,
              textDecoration: filler ? `underline wavy ${brand.danger}` : 'none',
              textUnderlineOffset: size * 0.12,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Hook: React.FC<{text: string; brand: Brand}> = ({text, brand}) => {
  const frame = useCurrentFrame();
  // Quick punch-in zoom plus a tiny shake on the first frames to stop the scroll.
  const zoom = interpolate(frame, [0, 8, 60], [1.25, 1, 1.06], {extrapolateRight: 'clamp'});
  const shake = frame < 10 ? Math.sin(frame * 2.2) * (10 - frame) : 0;
  return (
    <AbsoluteFill
      style={{
        padding: `${SAFE.top}px ${SAFE.right}px ${SAFE.bottom}px ${SAFE.left}px`,
        justifyContent: 'center',
        alignItems: 'center',
        transform: `scale(${zoom}) translateX(${shake}px)`,
      }}
    >
      <Words text={text} brand={brand} size={118} stagger={2} />
    </AbsoluteFill>
  );
};

const BeatCard: React.FC<{beat: Beat; brand: Brand; index: number}> = ({beat, brand, index}) => {
  const {text, quote, label} = beat;
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 90], [0, index % 2 ? -12 : 12]);
  return (
    <AbsoluteFill
      style={{
        padding: `${SAFE.top}px ${SAFE.right}px ${SAFE.bottom}px ${SAFE.left}px`,
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translateY(${drift}px)`,
        flexDirection: 'column',
        gap: 40,
      }}
    >
      {label ? (
        <div
          style={{
            fontFamily: brand.fontFamily,
            fontSize: 38,
            fontWeight: 800,
            letterSpacing: 4,
            color: brand.accentText,
            opacity: interpolate(frame, [0, 6], [0, 1], {extrapolateRight: 'clamp'}),
          }}
        >
          {label}
        </div>
      ) : null}
      <Words text={text} brand={brand} size={quote ? 84 : 96} serif={quote} stagger={quote ? 2 : 3} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{brand: Brand; cta: string; ctaSub: string}> = ({brand, cta, ctaSub}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const logoIn = spring({frame, fps, config: {damping: 12}});
  const ctaIn = spring({frame: frame - 10, fps, config: {damping: 10}});
  const pulse = 1 + 0.04 * Math.sin(Math.max(0, frame - 25) / 5);
  return (
    <AbsoluteFill
      style={{
        padding: `${SAFE.top}px ${SAFE.right}px ${SAFE.bottom}px ${SAFE.left}px`,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        gap: 56,
        fontFamily: brand.fontFamily,
      }}
    >
      <div style={{transform: `scale(${logoIn})`, textAlign: 'center'}}>
        {brand.logo ? <Img src={staticFile(brand.logo)} style={{width: 260, marginBottom: 24}} /> : null}
        <div style={{fontSize: 88, fontWeight: 800, color: brand.fg, letterSpacing: -2}}>{brand.name}</div>
      </div>
      <div
        style={{
          transform: `scale(${ctaIn * pulse})`,
          background: brand.accent,
          color: brand.onAccent,
          fontSize: 64,
          fontWeight: 800,
          padding: '30px 72px',
          borderRadius: 999,
          boxShadow: `0 20px 60px ${brand.accent}66`,
        }}
      >
        {cta}
      </div>
      <div
        style={{
          opacity: interpolate(frame, [20, 35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          color: brand.fg,
          fontSize: 44,
          fontWeight: 600,
          textAlign: 'center',
        }}
      >
        {ctaSub}
        <div style={{opacity: 0.7, marginTop: 12}}>{brand.handle}</div>
      </div>
    </AbsoluteFill>
  );
};

// Soft animated voice waveform in the background (ties the visuals to speaking).
const Waveform: React.FC<{brand: Brand}> = ({brand}) => {
  const frame = useCurrentFrame();
  const bars = 28;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 260}}>
      <div style={{display: 'flex', gap: 14, alignItems: 'center', height: 260, opacity: 0.18}}>
        {new Array(bars).fill(0).map((_, i) => {
          const h =
            40 +
            90 * Math.abs(Math.sin(frame / 6 + i * 0.7)) * Math.abs(Math.sin(frame / 17 + i * 0.3));
          return (
            <div key={i} style={{width: 14, height: h * 2, borderRadius: 14, background: brand.accent}} />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const FillerCounter: React.FC<{props: ReelProps}> = ({props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // Count each ~filler~ as it appears on screen (uses the same stagger as Words).
  let start = Math.round(props.hookSeconds * FPS);
  let count = 0;
  let lastHit = -999;
  props.beats.forEach((b) => {
    b.text.split(' ').forEach((w, i) => {
      const at = start + i * (b.quote ? 2 : 3) + 4;
      if (w.includes('~') && frame >= at) {
        count++;
        lastHit = at;
      }
    });
    start += Math.round(b.seconds * FPS);
  });
  const endAt = start;
  if (frame >= endAt) return null;
  const bump = spring({frame: frame - lastHit, fps, config: {damping: 8}});
  const scale = lastHit > 0 ? 1 + 0.25 * (1 - bump) : 1;
  const b = props.brand;
  return (
    <div
      style={{
        position: 'absolute',
        top: 250,
        right: SAFE.right,
        fontFamily: b.fontFamily,
        background: b.danger + '22',
        border: `3px solid ${b.danger}`,
        color: b.danger,
        borderRadius: 24,
        padding: '14px 26px',
        fontSize: 36,
        fontWeight: 800,
        transform: `scale(${scale})`,
        transformOrigin: 'right center',
      }}
    >
      Filler words: {count}
    </div>
  );
};

/** Shows the current voiceover phrase (up to 4 words), highlighting the word being spoken. */
export const Captions: React.FC<{captions: Caption[]; color: string; highlight: string; fontFamily: string}> = ({
  captions,
  color,
  highlight,
  fontFamily,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const idx = captions.findIndex((c) => ms >= c.startMs && ms < c.endMs);
  if (idx < 0) return null;
  const start = idx - (idx % 4);
  const group = captions.slice(start, start + 4);
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.left,
        right: SAFE.right,
        bottom: SAFE.bottom + 10,
        textAlign: 'center',
        fontFamily,
        fontSize: 50,
        fontWeight: 800,
        color,
        textShadow: '0 4px 16px rgba(0,0,0,0.8)',
      }}
    >
      {group.map((c, i) => (
        <span key={i} style={{color: start + i === idx ? highlight : color, marginRight: 14}}>
          {c.text.trim()}
        </span>
      ))}
    </div>
  );
};

const Tag: React.FC<{text: string; brand: Brand}> = ({text, brand}) => (
  <div
    style={{
      position: 'absolute',
      top: 256,
      left: SAFE.left,
      fontFamily: brand.fontFamily,
      fontSize: 30,
      fontWeight: 700,
      color: brand.fg,
      opacity: 0.6,
      border: `2px solid ${brand.fg}55`,
      borderRadius: 999,
      padding: '8px 22px',
    }}
  >
    {text}
  </div>
);

const ProgressBar: React.FC<{brand: Brand}> = ({brand}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        top: 140,
        left: SAFE.left,
        right: SAFE.left,
        height: 10,
        borderRadius: 10,
        background: `${brand.fg}22`,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${(frame / durationInFrames) * 100}%`,
          height: '100%',
          background: brand.accent,
        }}
      />
    </div>
  );
};

export const Reel: React.FC<ReelProps> = (props) => {
  const {brand, hook, hookSeconds, beats, cta, ctaSub, voiceover} = props;
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const angle = interpolate(frame, [0, durationInFrames], [150, 210]);

  let cursor = Math.round(hookSeconds * FPS);
  const beatSeqs = beats.map((b, i) => {
    const from = cursor;
    const len = Math.round(b.seconds * FPS);
    cursor += len;
    return (
      <Sequence key={i} from={from} durationInFrames={len}>
        <BeatCard beat={b} brand={brand} index={i} />
      </Sequence>
    );
  });

  return (
    <AbsoluteFill
      style={{background: `linear-gradient(${angle}deg, ${brand.bg} 0%, ${brand.bg2} 100%)`}}
    >
      <Waveform brand={brand} />
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
      {props.music ? <Audio src={staticFile(props.music)} volume={0.1} /> : null}
      <Sequence durationInFrames={Math.round(hookSeconds * FPS)}>
        <Hook text={hook} brand={brand} />
      </Sequence>
      {beatSeqs}
      <Sequence from={cursor}>
        <EndCard brand={brand} cta={cta} ctaSub={ctaSub} />
      </Sequence>
      {props.fillerCounter ? <FillerCounter props={props} /> : null}
      {props.captions ? (
        <Captions captions={props.captions} color={brand.fg} highlight={brand.accentText} fontFamily={brand.fontFamily} />
      ) : null}
      {props.tag ? <Tag text={props.tag} brand={brand} /> : null}
      <ProgressBar brand={brand} />
    </AbsoluteFill>
  );
};
