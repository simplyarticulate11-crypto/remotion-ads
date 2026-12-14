import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {colors, fonts, URL, WORDMARK} from '../brand/brand';
import type {Caption} from '../reel/Reel';
import captionsJson from './wordsCaptions.json';

/**
 * Broad-hook ad: "16,000 words a day. How many did you practice? Zero."
 * Stat: Mehl et al. (2007), Science 317:82, "Are women really more talkative than men?"
 * (about 16,000 words a day for both women and men). 16,000 x 365 = 5.84 million a year.
 * Voiceover: ElevenLabs, voice "Marcus - Bright, Upbeat and Clear", eleven_v4.
 * Word captions come from the timings ElevenLabs returned with the voiceover.
 */
export const WORDS_FPS = 30;
const END_AT = 19.7; // "Try SimplyArticulate Pro free for three days" plays over the end card
const VO_END = 22.6;
export const wordsDuration = Math.round((VO_END + 1.4) * WORDS_FPS);
const captions = captionsJson as Caption[];

type ShotProps = {f: number};
type Shot = {at: number; bg: string; C: React.FC<ShotProps>};

const ease = Easing.bezier(0.2, 0.9, 0.2, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pop = (f: number, delay = 0, damping = 10) => spring({frame: f - delay, fps: WORDS_FPS, config: {damping, mass: 0.6}});
const center: React.CSSProperties = {justifyContent: 'center', alignItems: 'center', flexDirection: 'column', paddingBottom: 300};
const big = (size: number, color = colors.text): React.CSSProperties => ({
  fontFamily: fonts.sans, fontWeight: 900, fontSize: size, color, letterSpacing: -3, lineHeight: 1, textAlign: 'center',
});
const label = (size: number, color = colors.muted): React.CSSProperties => ({fontFamily: fonts.sans, fontWeight: 700, fontSize: size, color, textAlign: 'center'});

const SourceTag: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', top: 200, left: 0, right: 0, ...label(36, colors.bg), opacity: interpolate(f, [4, 12], [0, 0.75], clamp)}}>
    Mehl et al., Science, 2007
  </div>
);

// Deterministic pseudo-random for bubble placement.
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const BUBBLE_WORDS = ['so', 'like', 'okay', 'right', 'yeah', 'actually', 'hey', 'basically', 'well', 'sure', 'wait', 'honestly', 'cool', 'anyway', 'no way', 'totally'];

const Bubble: React.FC<{text: string; x: number; y: number; s: number; c: string}> = ({text, x, y, s, c}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: c, borderRadius: 30, padding: '14px 28px',
    ...big(44, colors.bg), letterSpacing: 0, whiteSpace: 'nowrap'}}>
    {text}
  </div>
);

const BubbleField: React.FC<{f: number; count: number; rate: number}> = ({f, count, rate}) => (
  <AbsoluteFill>
    {Array.from({length: count}).map((_, i) => {
      const s = pop(f, i * rate, 9);
      const c = [colors.blueText, colors.cyan, colors.surface2, colors.think][i % 4];
      return <Bubble key={i} text={BUBBLE_WORDS[i % BUBBLE_WORDS.length]} x={80 + rnd(i) * 920} y={140 + rnd(i + 99) * 1100} s={s * 0.9} c={c} />;
    })}
  </AbsoluteFill>
);

// 1. "You say about sixteen thousand"
const Counter: React.FC<ShotProps> = ({f}) => {
  const n = Math.round(interpolate(f, [0, 44], [0, 16000], {...clamp, easing: ease}));
  return (
    <AbsoluteFill style={center}>
      <BubbleField f={f} count={14} rate={3} />
      <div style={{background: colors.bg, borderRadius: 50, padding: '40px 60px', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
        <div style={{...big(250, colors.cyan), fontVariantNumeric: 'tabular-nums'}}>{n.toLocaleString('en-US')}</div>
      </div>
    </AbsoluteFill>
  );
};

// 2. "words a day."
const PerDay: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <SourceTag f={f} />
    <div style={{...big(260, colors.bg), fontVariantNumeric: 'tabular-nums', transform: `scale(${pop(f, 0, 9)})`}}>16,000</div>
    <div style={{...big(120, colors.bg), marginTop: 30, opacity: pop(f, 4)}}>words / day</div>
  </AbsoluteFill>
);

// 3. "That's almost six million a year."
const PerYear: React.FC<ShotProps> = ({f}) => {
  const n = Math.round(interpolate(f, [0, 40], [16000, 5840000], {...clamp, easing: ease}));
  return (
    <AbsoluteFill style={center}>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 120px)', gap: 18, marginBottom: 70}}>
        {Array.from({length: 12}).map((_, i) => {
          const s = pop(f, i * 1.5, 10);
          return (
            <div key={i} style={{height: 110, borderRadius: 22, background: colors.surface2, overflow: 'hidden', transform: `scale(${s})`}}>
              <div style={{height: 26, background: colors.blue}} />
              <div style={{...label(38, colors.text), fontWeight: 900, marginTop: 18}}>{i + 1}</div>
            </div>
          );
        })}
      </div>
      <div style={{...big(200, colors.cyan), fontVariantNumeric: 'tabular-nums'}}>{n.toLocaleString('en-US')}</div>
      <div style={{...big(100), marginTop: 26}}>words / year</div>
    </AbsoluteFill>
  );
};

// 4. "How many did you practice?"
const HowMany: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <div style={{...label(64, colors.blueText), fontWeight: 800, letterSpacing: 8, opacity: pop(f)}}>WORDS PRACTICED</div>
    <div style={{display: 'flex', gap: 20, marginTop: 50}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: 230, height: 320, borderRadius: 36, background: colors.surface2, display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `translateY(${Math.sin((f + i * 6) / 3) * 14}px)`}}>
          <div style={big(220, colors.muted)}>?</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// 5. "Zero."
const Zero: React.FC<ShotProps> = ({f}) => {
  const s = pop(f, 0, 6);
  const shake = f < 10 ? Math.sin(f * 3.1) * (10 - f) * 3 : 0;
  return (
    <AbsoluteFill style={center}>
      <div style={{...big(760, colors.text), letterSpacing: -20, transform: `translateX(${shake}px) scale(${interpolate(s, [0, 1], [2.2, 1])})`}}>0</div>
    </AbsoluteFill>
  );
};

const Check: React.FC<{f: number; d: number; text: string}> = ({f, d, text}) => {
  const s = pop(f, d, 8);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 70, background: colors.reward, borderRadius: 999, padding: '22px 54px', transform: `scale(${s})`}}>
      <div style={big(80, colors.bg)}>✓</div>
      <div style={{...big(90, colors.bg), letterSpacing: -2}}>{text}</div>
    </div>
  );
};

// 6. "Athletes train."
const Athletes: React.FC<ShotProps> = ({f}) => {
  const lift = Math.abs(Math.sin(f / 5)) * 120;
  return (
    <AbsoluteFill style={center}>
      <div style={{...big(120), marginBottom: 60, opacity: pop(f)}}>Athletes</div>
      <svg width={760} height={420} viewBox="0 0 380 210">
        <g transform={`translate(0 ${-lift / 2})`}>
          <rect x={40} y={92} width={300} height={16} rx={8} fill={colors.muted} />
          <rect x={30} y={40} width={36} height={120} rx={10} fill={colors.blueText} />
          <rect x={72} y={60} width={26} height={80} rx={8} fill={colors.cyan} />
          <rect x={314} y={40} width={36} height={120} rx={10} fill={colors.blueText} />
          <rect x={282} y={60} width={26} height={80} rx={8} fill={colors.cyan} />
        </g>
      </svg>
      <Check f={f} d={14} text="TRAIN" />
    </AbsoluteFill>
  );
};

// 7. "Musicians rehearse."
const Musicians: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <div style={{...big(120), marginBottom: 60, opacity: pop(f)}}>Musicians</div>
    <div style={{display: 'flex', gap: 8, position: 'relative'}}>
      {Array.from({length: 9}).map((_, i) => {
        const down = Math.floor(f / 4) % 9 === i;
        return <div key={i} style={{width: 88, height: 380, borderRadius: '0 0 18px 18px', background: down ? colors.cyan : colors.text, transform: `translateY(${down ? 14 : 0}px)`}} />;
      })}
      {[0, 1, 2, 4, 5, 7].map((i) => (
        <div key={`b${i}`} style={{position: 'absolute', left: i * 96 + 62, top: 0, width: 56, height: 230, borderRadius: '0 0 12px 12px', background: colors.bg}} />
      ))}
    </div>
    <Check f={f} d={16} text="REHEARSE" />
  </AbsoluteFill>
);

const Person: React.FC<{color: string; scale?: number}> = ({color, scale = 1}) => (
  <div style={{width: 120 * scale, height: 170 * scale, position: 'relative'}}>
    <div style={{position: 'absolute', left: 30 * scale, top: 0, width: 60 * scale, height: 60 * scale, borderRadius: '50%', background: color}} />
    <div style={{position: 'absolute', left: 0, top: 70 * scale, width: 120 * scale, height: 100 * scale, borderRadius: `${60 * scale}px ${60 * scale}px 16px 16px`, background: color}} />
  </div>
);

// 8. "You?"
const You: React.FC<ShotProps> = ({f}) => {
  const s = pop(f, 0, 8);
  return (
    <AbsoluteFill style={center}>
      <div style={{position: 'relative', transform: `scale(${s})`}}>
        <Person color={colors.text} scale={2.6} />
        <div style={{position: 'absolute', right: -170, top: -90, ...big(260, colors.bg), transform: `rotate(${interpolate(s, [0, 1], [-30, 12])}deg)`}}>?</div>
      </div>
    </AbsoluteFill>
  );
};

// 9. "You just wing it."
const WingIt: React.FC<ShotProps> = ({f}) => {
  const flap = Math.sin(f / 2.2) * 22;
  const wing = (dir: 1 | -1) => (
    <div style={{transform: `scaleX(${dir})`}}>
      <svg width={300} height={260} viewBox="0 0 150 130" style={{transform: `rotate(${-flap}deg)`, transformOrigin: '0% 70%'}}>
        <path d="M0 90 C30 20 90 0 148 6 C120 26 128 40 100 48 C118 58 104 72 80 74 C92 86 70 96 50 96 Z" fill={colors.text} />
      </svg>
    </div>
  );
  return (
    <AbsoluteFill style={center}>
      <div style={{display: 'flex', alignItems: 'center', transform: `translateY(${Math.sin(f / 4) * 20}px)`}}>
        <div style={{transform: 'translateX(10px)'}}>{wing(-1)}</div>
        <div style={{width: 90, height: 90, borderRadius: '50%', background: colors.danger, zIndex: 1}} />
        <div style={{transform: 'translateX(-10px)'}}>{wing(1)}</div>
      </div>
      <div style={{...big(190, colors.danger), marginTop: 70, transform: `scale(${pop(f, 6, 8)}) rotate(-4deg)`}}>WING IT</div>
    </AbsoluteFill>
  );
};

const CalendarIcon: React.FC = () => (
  <svg width={110} height={110} viewBox="0 0 50 50">
    <rect x={4} y={8} width={42} height={38} rx={7} fill={colors.blue} />
    <rect x={4} y={8} width={42} height={12} rx={6} fill={colors.dangerFill} />
    <rect x={13} y={3} width={5} height={11} rx={2.5} fill={colors.surface2} />
    <rect x={32} y={3} width={5} height={11} rx={2.5} fill={colors.surface2} />
    <text x={25} y={41} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={18} fill="#fff">10</text>
  </svg>
);
const BriefcaseIcon: React.FC = () => (
  <svg width={110} height={110} viewBox="0 0 50 50">
    <rect x={17} y={7} width={16} height={10} rx={3} stroke={colors.blueText} strokeWidth={4} fill="none" />
    <rect x={3} y={15} width={44} height={30} rx={6} fill={colors.blueText} />
    <rect x={3} y={26} width={44} height={4} fill={colors.blue} />
  </svg>
);
const GlassIcon: React.FC = () => (
  <svg width={110} height={110} viewBox="0 0 50 50">
    <path d="M14 4 H36 L33 22 C32 28 18 28 17 22 Z" fill={colors.cyan} />
    <rect x={23.5} y={26} width={3} height={14} fill={colors.muted} />
    <rect x={15} y={40} width={20} height={4} rx={2} fill={colors.muted} />
  </svg>
);

const SITUATIONS = [
  {Icon: CalendarIcon, t: 'Team meeting', sub: 'Mon 10:00 · you present'},
  {Icon: BriefcaseIcon, t: 'Job interview', sub: 'Tue 2:30 · "Tell me about yourself"'},
  {Icon: GlassIcon, t: 'The toast', sub: 'Sat 7:00 · "Say a few words?"'},
];

// 10-12. "Every meeting. Every interview. Every toast."
const Situation = (idx: number): React.FC<ShotProps> => {
  const C: React.FC<ShotProps> = ({f}) => (
    <AbsoluteFill style={{...center, gap: 34}}>
      <div style={{...label(56, colors.blueText), fontWeight: 900, letterSpacing: 10, marginBottom: 10}}>EVERY</div>
      {SITUATIONS.slice(0, idx + 1).map((s, i) => {
        const isNew = i === idx;
        const k = isNew ? pop(f, 0, 9) : 1;
        return (
          <div key={s.t} style={{width: 880, display: 'flex', alignItems: 'center', gap: 34, padding: '34px 44px', borderRadius: 40,
            background: isNew ? colors.text : colors.surface2, opacity: isNew ? 1 : 0.55,
            transform: `translateX(${interpolate(k, [0, 1], [900, 0])}px) scale(${isNew ? 1 : 0.92})`}}>
            <s.Icon />
            <div>
              <div style={{...big(72, isNew ? colors.bg : colors.text), textAlign: 'left', letterSpacing: -1}}>{s.t}</div>
              <div style={{...label(36, isNew ? colors.surface2 : colors.muted), textAlign: 'left', marginTop: 8}}>{s.sub}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
  C.displayName = `Situation${idx + 1}`;
  return C;
};

// 13. "So practice one minute a day."
const OneMinute: React.FC<ShotProps> = ({f}) => {
  const R = 250;
  const C = 2 * Math.PI * R;
  const p = interpolate(f, [0, 52], [0, 1], clamp);
  const secs = Math.max(0, 60 - Math.round(p * 60));
  return (
    <AbsoluteFill style={center}>
      <div style={{position: 'relative', width: 600, height: 600, transform: `scale(${pop(f, 0, 11)})`}}>
        <svg width={600} height={600} style={{position: 'absolute', inset: 0, transform: 'rotate(-90deg)'}}>
          <circle cx={300} cy={300} r={R} stroke={colors.surface2} strokeWidth={40} fill="none" />
          <circle cx={300} cy={300} r={R} stroke={colors.cyan} strokeWidth={40} fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * p} />
        </svg>
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{...big(190), fontVariantNumeric: 'tabular-nums'}}>{secs === 60 ? '1:00' : `0:${String(secs).padStart(2, '0')}`}</div>
        </AbsoluteFill>
      </div>
      <div style={{...big(110), marginTop: 50, opacity: pop(f, 6)}}>1 minute a day</div>
    </AbsoluteFill>
  );
};

// 14. "Speak."
const Speak: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16, height: 460}}>
      {Array.from({length: 15}).map((_, i) => {
        const h = 60 + Math.abs(Math.sin(f / 2.5 + i * 0.9) * Math.cos(i * 0.5)) * 380;
        return <div key={i} style={{width: 42, height: h, borderRadius: 21, background: colors.bg}} />;
      })}
    </div>
    <div style={{...big(200, colors.bg), marginTop: 40, transform: `scale(${pop(f, 0, 8)})`}}>SPEAK</div>
  </AbsoluteFill>
);

// 15. "Fix one thing."
const FixOne: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <div style={{...label(40, colors.muted), marginBottom: 24, opacity: 0.8}}>Demo take</div>
    <div style={{width: 880, borderRadius: 44, background: colors.surface, border: `6px solid ${colors.cyan}`, padding: '50px 56px', transform: `scale(${pop(f, 0, 10)})`}}>
      <div style={{...label(46, colors.cyan), fontWeight: 900, letterSpacing: 6, textAlign: 'left'}}>ONE THING TO FIX</div>
      <div style={{...big(84), textAlign: 'left', letterSpacing: -2, marginTop: 26, opacity: pop(f, 6)}}>Open with your answer.</div>
    </div>
  </AbsoluteFill>
);

// 16. "Go again."
const GoAgain: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <svg width={420} height={420} viewBox="0 0 100 100" style={{transform: `rotate(${interpolate(f, [0, 24], [-200, 0], {...clamp, easing: ease})}deg)`}}>
      <path d="M80 50 A30 30 0 1 1 65 24" stroke={colors.bg} strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d="M56 10 L76 22 L58 36 Z" fill={colors.bg} />
    </svg>
    <div style={{...big(170, colors.bg), marginTop: 40, transform: `scale(${pop(f, 4, 8)})`}}>TAKE 2</div>
  </AbsoluteFill>
);

const SHOTS: Shot[] = [
  {at: 0.0, bg: colors.surface, C: Counter},
  {at: 1.84, bg: colors.cyan, C: PerDay},
  {at: 2.72, bg: colors.bg, C: PerYear},
  {at: 4.8, bg: colors.surface, C: HowMany},
  {at: 6.45, bg: colors.blue, C: Zero},
  {at: 7.36, bg: colors.bg, C: Athletes},
  {at: 8.64, bg: colors.surface, C: Musicians},
  {at: 10.16, bg: colors.cyan, C: You},
  {at: 10.8, bg: colors.bg, C: WingIt},
  {at: 12.0, bg: colors.surface, C: Situation(0)},
  {at: 13.0, bg: colors.surface, C: Situation(1)},
  {at: 13.96, bg: colors.surface, C: Situation(2)},
  {at: 15.04, bg: colors.bg, C: OneMinute},
  {at: 17.0, bg: colors.cyan, C: Speak},
  {at: 17.68, bg: colors.bg, C: FixOne},
  {at: 18.8, bg: colors.reward, C: GoAgain},
];

// Pro-trial end card: logo, wordmark, trial button and price line.
const TrialCard: React.FC = () => {
  const f = useCurrentFrame();
  const s = pop(f, 0, 12);
  const cta = pop(f, 8, 10);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 50, padding: '200px 140px 380px 140px'}}>
      <div style={{textAlign: 'center', transform: `scale(${s})`}}>
        <Img src={staticFile('logo.png')} style={{width: 250, marginBottom: 20}} />
        <div style={{fontFamily: fonts.sans, fontSize: 86, fontWeight: 800, letterSpacing: -2, color: colors.text}}>{WORDMARK}</div>
      </div>
      <div style={{...big(76, colors.cyan), letterSpacing: -1, opacity: pop(f, 4)}}>Practice out loud.</div>
      <div style={{fontFamily: fonts.sans, fontSize: 60, fontWeight: 800, color: '#fff', background: colors.blue, padding: '32px 64px', borderRadius: 999,
        boxShadow: `0 0 0 ${interpolate(Math.sin(f / 5), [-1, 1], [0, 18])}px rgba(90,209,255,0.25)`, transform: `scale(${cta})`}}>
        Start 3-day free trial
      </div>
      <div style={{...label(42, colors.text), fontWeight: 600, opacity: interpolate(f, [16, 28], [0, 1], clamp)}}>
        Then $6.99/mo. Cancel anytime.
        <br />
        {URL} · Link in bio
      </div>
    </AbsoluteFill>
  );
};

// Punch-in zoom + white flash at the start of each cut, then a slow push.
const Punch: React.FC<{children: React.ReactNode; bg: string}> = ({children, bg}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f, fps: WORDS_FPS, config: {damping: 14, mass: 0.5}});
  const scale = interpolate(s, [0, 1], [1.2, 1]) * (1 + f * 0.002);
  const flash = interpolate(f, [0, 4], [0.45, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: bg}}>
      <AbsoluteFill style={{transform: `scale(${scale})`}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{C: React.FC<ShotProps>}> = ({C}) => <C f={useCurrentFrame()} />;

const KEY_WORDS = /^(sixteen|thousand|six|million|practice|zero|train|rehearse|wing|meeting|interview|toast|minute|speak|fix|again)/i;

const BottomCaption: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / WORDS_FPS) * 1000;
  if (ms >= END_AT * 1000) return null;
  const c = captions.find((x) => ms >= x.startMs && ms < x.endMs);
  if (!c) return null;
  const local = frame - Math.round((c.startMs / 1000) * WORDS_FPS);
  const shot = [...SHOTS].reverse().find((sh) => ms >= sh.at * 1000);
  const darkBg = !shot || [colors.bg, colors.surface].includes(shot.bg);
  const s = spring({frame: local, fps: WORDS_FPS, config: {damping: 9, mass: 0.5}});
  return (
    <div style={{position: 'absolute', left: 80, right: 160, top: 1330, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 900, fontSize: 108,
      color: KEY_WORDS.test(c.text) && darkBg ? colors.cyan : '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.35)',
      transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`}}>
      {c.text.replace(/[,.:?]+$/, '')}
    </div>
  );
};

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, top: 0, height: 12, width: `${(frame / wordsDuration) * 100}%`, background: colors.cyan}} />;
};

export const SixteenThousand: React.FC<{withMusic: boolean}> = ({withMusic}) => {
  const f = (s: number) => Math.round(s * WORDS_FPS);
  return (
    <AbsoluteFill style={{background: colors.bg}}>
      {SHOTS.map((sh, i) => {
        const next = i + 1 < SHOTS.length ? SHOTS[i + 1].at : END_AT;
        return (
          <Sequence key={i} from={f(sh.at)} durationInFrames={f(next) - f(sh.at)} name={sh.C.displayName || sh.C.name || `Shot ${i + 1}`}>
            <Punch bg={sh.bg}><ShotView C={sh.C} /></Punch>
          </Sequence>
        );
      })}
      <Sequence from={f(END_AT)} name="TrialCard">
        <Punch bg={colors.bg}><TrialCard /></Punch>
      </Sequence>
      <BottomCaption />
      <Progress />
      {withMusic ? (
        <>
          {/* The beat ends around 19.8s, so a second pass from 4s carries it under the end card. */}
          <Sequence durationInFrames={f(END_AT) + 3} name="Music">
            <Audio src={staticFile('audio/huss-fast-beat.mp3')} volume={0.1} />
          </Sequence>
          <Sequence from={f(END_AT)} name="Music (end card)">
            <Audio src={staticFile('audio/huss-fast-beat.mp3')} trimBefore={f(4)}
              volume={(fr) => 0.1 * interpolate(fr, [0, 4, wordsDuration - f(END_AT) - 12, wordsDuration - f(END_AT)], [0.3, 1, 1, 0], clamp)} />
          </Sequence>
        </>
      ) : null}
      <Audio src={staticFile('audio/words-vo.mp3')} />
    </AbsoluteFill>
  );
};
