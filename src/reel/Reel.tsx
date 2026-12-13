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
  /** Text color on top of the accent color. */
  onAccent: string;
  fontFamily: string;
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
};

export const FPS = 30;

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
}> = ({text, brand, size, stagger = 3}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  return (
    <div
      style={{
        fontFamily: brand.fontFamily,
        fontSize: size,
        fontWeight: 900,
        lineHeight: 1.08,
        letterSpacing: -1,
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
          return {hl, w: raw.replace(/\*/g, '')};
        });
      })().map(({hl, w}, i) => {
        const s = spring({frame: frame - i * stagger, fps, config: {damping: 14, mass: 0.6}});
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: interpolate(s, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'}),
              transform: `translateY(${interpolate(s, [0, 1], [50, 0])}px) scale(${interpolate(s, [0, 1], [0.8, 1])})`,
              color: hl ? brand.onAccent : brand.fg,
              background: hl ? brand.accent : 'transparent',
              padding: hl ? `0 ${size * 0.15}px` : 0,
              borderRadius: hl ? size * 0.15 : 0,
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

const BeatCard: React.FC<{text: string; brand: Brand; index: number}> = ({text, brand, index}) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 90], [0, index % 2 ? -12 : 12]);
  return (
    <AbsoluteFill
      style={{
        padding: `${SAFE.top}px ${SAFE.right}px ${SAFE.bottom}px ${SAFE.left}px`,
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translateY(${drift}px)`,
      }}
    >
      <Words text={text} brand={brand} size={96} />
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
        {brand.logo ? (
          <Img src={staticFile(brand.logo)} style={{width: 360}} />
        ) : (
          <div style={{fontSize: 92, fontWeight: 900, color: brand.fg, letterSpacing: -2}}>
            {brand.name}
          </div>
        )}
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
        <BeatCard text={b.text} brand={brand} index={i} />
      </Sequence>
    );
  });

  return (
    <AbsoluteFill
      style={{background: `linear-gradient(${angle}deg, ${brand.bg} 0%, ${brand.bg2} 100%)`}}
    >
      <Waveform brand={brand} />
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
      <Sequence durationInFrames={Math.round(hookSeconds * FPS)}>
        <Hook text={hook} brand={brand} />
      </Sequence>
      {beatSeqs}
      <Sequence from={cursor}>
        <EndCard brand={brand} cta={cta} ctaSub={ctaSub} />
      </Sequence>
      <ProgressBar brand={brand} />
    </AbsoluteFill>
  );
};
