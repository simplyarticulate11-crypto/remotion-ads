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
import {URL, WORDMARK, colors, fonts} from '../brand/brand';
import {Caption, Captions} from '../reel/Reel';
import dailyVoCaptions from './dailyVoCaptions.json';

/**
 * Concept 1: Daily Debate Drop. One video per day from props.
 * imageUrl: a file in public/ (e.g. "daily/remote-work.webp") or a full https URL.
 * topScore: only a real score from that day's leaderboard; leave out otherwise.
 */
export type DailyDebateProps = {
  date: string;
  claim: string;
  imageUrl?: string;
  topScore?: number;
  voiceoverSrc?: string;
  captions?: Caption[];
  /** Scene start times in seconds (match these to the voiceover) and total length. */
  timings?: {pick: number; timer: number; end: number; total: number};
  musicSrc?: string;
};

export const dailyDebateDefaults: DailyDebateProps = {
  date: 'Sat, Dec 13',
  claim: 'Remote work is better than office work.',
  voiceoverSrc: 'audio/daily-vo.mp3',
  musicSrc: 'audio/huss-beat.wav',
  timings: {pick: 3.8, timer: 6.18, end: 8.92, total: 12},
  captions: dailyVoCaptions,
};

const DEFAULT_TIMINGS = {pick: 3.2, timer: 6, end: 9.2, total: 12};
export const dailyDuration = (p: DailyDebateProps) => Math.round((p.timings ?? DEFAULT_TIMINGS).total * DAILY_FPS);

export const DAILY_FPS = 30;
export const DAILY_DURATION = 12 * DAILY_FPS;

const SAFE = {top: 220, bottom: 420, left: 80, right: 160};

const pad: React.CSSProperties = {
  padding: `${SAFE.top}px ${SAFE.right}px ${SAFE.bottom}px ${SAFE.left}px`,
  justifyContent: 'center',
  alignItems: 'center',
  flexDirection: 'column',
};

const fadeIn = (frame: number, at = 0, len = 8) =>
  interpolate(frame, [at, at + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Label: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = colors.blueText}) => (
  <div style={{fontFamily: fonts.sans, fontSize: 40, fontWeight: 800, letterSpacing: 6, color}}>{children}</div>
);

const ClaimScene: React.FC<DailyDebateProps> = ({date, claim}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: frame - 4, fps, config: {damping: 14}});
  const zoom = interpolate(frame, [0, 6], [1.15, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{...pad, gap: 48, transform: `scale(${zoom})`}}>
      <div style={{opacity: fadeIn(frame), textAlign: 'center'}}>
        <Label>TODAY'S DEBATE</Label>
        <div style={{fontFamily: fonts.sans, fontSize: 34, color: colors.muted, marginTop: 10}}>{date}</div>
      </div>
      <div
        style={{
          fontFamily: fonts.serif,
          fontWeight: 700,
          fontSize: 96,
          lineHeight: 1.12,
          color: colors.text,
          textAlign: 'center',
          opacity: pop,
          transform: `translateY(${interpolate(pop, [0, 1], [40, 0])}px)`,
        }}
      >
        “{claim}”
      </div>
      <div
        style={{
          fontFamily: fonts.sans,
          fontSize: 56,
          fontWeight: 800,
          color: colors.speak,
          opacity: fadeIn(frame, 30),
        }}
      >
        Agree or disagree?
      </div>
    </AbsoluteFill>
  );
};

const SideButton: React.FC<{text: string; color: string; delay: number; picked: boolean}> = ({
  text,
  color,
  delay,
  picked,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delay, fps, config: {damping: 10}});
  return (
    <div
      style={{
        width: 380,
        padding: '44px 0',
        borderRadius: 36,
        textAlign: 'center',
        fontFamily: fonts.sans,
        fontSize: 64,
        fontWeight: 900,
        letterSpacing: 2,
        color: '#fff',
        background: color,
        transform: `scale(${s * (picked ? 1.08 : 1)})`,
        boxShadow: picked ? `0 0 0 8px ${colors.text}, 0 24px 80px ${color}aa` : `0 20px 60px ${color}55`,
      }}
    >
      {text}
    </div>
  );
};

const PickScene: React.FC<DailyDebateProps> = ({claim}) => {
  const frame = useCurrentFrame();
  // Alternate the "tap" between sides so the viewer imagines picking.
  const picked = frame > 30 ? (Math.floor((frame - 30) / 14) % 2 === 0 ? 'for' : 'against') : null;
  return (
    <AbsoluteFill style={{...pad, gap: 64}}>
      <div
        style={{
          fontFamily: fonts.serif,
          fontWeight: 600,
          fontSize: 52,
          color: colors.muted,
          textAlign: 'center',
          opacity: fadeIn(frame),
        }}
      >
        “{claim}”
      </div>
      <div style={{display: 'flex', gap: 40}}>
        <SideButton text="FOR" color={colors.blue} delay={4} picked={picked === 'for'} />
        <SideButton text="AGAINST" color={colors.dangerFill} delay={9} picked={picked === 'against'} />
      </div>
      <div
        style={{fontFamily: fonts.sans, fontSize: 64, fontWeight: 900, color: colors.text, opacity: fadeIn(frame, 14)}}
      >
        Pick a side.
      </div>
    </AbsoluteFill>
  );
};

const TimerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // Count down from 1:00, a bit faster than real time for energy.
  const secs = Math.max(0, 60 - Math.floor((frame / fps) * 2));
  const label = `0:${String(secs).padStart(2, '0')}`.replace('0:60', '1:00');
  const ring = interpolate(frame, [0, 120], [1, 0.9]);
  const chips = ['Relevance', 'Organization', 'Support', 'Clarity'];
  const r = 210;
  const c = 2 * Math.PI * r;
  return (
    <AbsoluteFill style={{...pad, gap: 56}}>
      <div style={{position: 'relative', width: 480, height: 480}}>
        <svg width={480} height={480} style={{position: 'absolute', transform: 'rotate(-90deg)'}}>
          <circle cx={240} cy={240} r={r} stroke={colors.surface2} strokeWidth={22} fill="none" />
          <circle
            cx={240}
            cy={240}
            r={r}
            stroke={colors.speak}
            strokeWidth={22}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - ring * (secs / 60))}
          />
        </svg>
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{fontFamily: fonts.sans, fontSize: 150, fontWeight: 800, color: colors.speak}}>{label}</div>
        </AbsoluteFill>
      </div>
      <div
        style={{
          fontFamily: fonts.sans,
          fontSize: 60,
          fontWeight: 900,
          color: colors.text,
          textAlign: 'center',
          lineHeight: 1.15,
          opacity: fadeIn(frame, 6),
        }}
      >
        60 seconds.
        <br />
        One practice score.
      </div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'center'}}>
        {chips.map((ch, i) => (
          <div
            key={ch}
            style={{
              fontFamily: fonts.sans,
              fontSize: 34,
              fontWeight: 700,
              color: colors.blueText,
              background: colors.surface,
              border: `2px solid ${colors.surface2}`,
              borderRadius: 999,
              padding: '12px 28px',
              opacity: fadeIn(frame, 20 + i * 5, 6),
            }}
          >
            {ch}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const EndScene: React.FC<{topScore?: number}> = ({topScore}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12}});
  const cta = spring({frame: frame - 8, fps, config: {damping: 10}});
  const pulse = 1 + 0.04 * Math.sin(Math.max(0, frame - 20) / 5);
  return (
    <AbsoluteFill style={{...pad, gap: 52}}>
      <div style={{textAlign: 'center', transform: `scale(${s})`}}>
        <Img src={staticFile('logo.png')} style={{width: 240, marginBottom: 20}} />
        <div style={{fontFamily: fonts.sans, fontSize: 84, fontWeight: 800, letterSpacing: -2, color: colors.text}}>
          {WORDMARK}
        </div>
      </div>
      <div
        style={{
          fontFamily: fonts.sans,
          fontSize: 58,
          fontWeight: 800,
          color: '#fff',
          background: colors.blue,
          padding: '30px 64px',
          borderRadius: 999,
          transform: `scale(${cta * pulse})`,
          boxShadow: `0 20px 60px ${colors.blue}88`,
        }}
      >
        Play today's challenge
      </div>
      <div style={{fontFamily: fonts.sans, fontSize: 42, fontWeight: 600, color: colors.text, textAlign: 'center', opacity: fadeIn(frame, 16)}}>
        {topScore ? (
          <div style={{color: colors.reward, fontWeight: 800, marginBottom: 12}}>Top score so far: {topScore}. Beat it?</div>
        ) : null}
        Free at {URL} · Link in bio
        <div style={{color: colors.muted, marginTop: 12, fontSize: 36}}>Leaderboard closes at midnight.</div>
      </div>
    </AbsoluteFill>
  );
};

export const DailyDebate: React.FC<DailyDebateProps> = (props) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const src = props.imageUrl ? (props.imageUrl.startsWith('http') ? props.imageUrl : staticFile(props.imageUrl)) : null;
  const sec = (s: number) => Math.round(s * DAILY_FPS);
  const tm = props.timings ?? DEFAULT_TIMINGS;
  return (
    <AbsoluteFill style={{background: colors.bg}}>
      {props.voiceoverSrc ? <Audio src={staticFile(props.voiceoverSrc)} /> : null}
      {props.musicSrc ? <Audio src={staticFile(props.musicSrc)} volume={0.1} /> : null}
      {src ? (
        <AbsoluteFill>
          <Img
            src={src}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.35,
              transform: `scale(${interpolate(frame, [0, durationInFrames], [1.05, 1.18])})`,
            }}
          />
          <AbsoluteFill style={{background: `linear-gradient(180deg, ${colors.bg}cc 0%, ${colors.bg}66 45%, ${colors.bg} 100%)`}} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% ${interpolate(frame, [0, durationInFrames], [30, 60])}%, #1b2a5a 0%, ${colors.bg} 65%)`,
          }}
        />
      )}
      <Sequence durationInFrames={sec(tm.pick)}>
        <ClaimScene {...props} />
      </Sequence>
      <Sequence from={sec(tm.pick)} durationInFrames={sec(tm.timer - tm.pick)}>
        <PickScene {...props} />
      </Sequence>
      <Sequence from={sec(tm.timer)} durationInFrames={sec(tm.end - tm.timer)}>
        <TimerScene />
      </Sequence>
      <Sequence from={sec(tm.end)}>
        <EndScene topScore={props.topScore} />
      </Sequence>
      {props.captions ? (
        <Captions captions={props.captions} color={colors.text} highlight={colors.speak} fontFamily={fonts.sans} />
      ) : null}
    </AbsoluteFill>
  );
};
