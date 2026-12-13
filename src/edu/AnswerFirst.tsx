import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, WORDMARK} from '../brand/brand';
import type {Caption} from '../reel/Reel';
import {EndCard} from '../huss/HussVideo';
import captionsJson from './answerFirstCaptions.json';

/**
 * Educational animated explainer: the "Answer first" method (answer, one example, takeaway).
 * Flat motion graphics in brand colors, a new shot every ~1s with a punch-in zoom and flash
 * on each cut, word-by-word captions from the ElevenLabs voiceover timings.
 */
export const EDU_FPS = 30;
export const answerFirstDuration = Math.round(19.6 * EDU_FPS);
const captions = captionsJson as Caption[];

type ShotProps = {f: number};
type Shot = {at: number; bg: string; C: React.FC<ShotProps>};

const ease = Easing.bezier(0.2, 0.9, 0.2, 1);
const pop = (f: number, delay = 0, damping = 10) => spring({frame: f - delay, fps: EDU_FPS, config: {damping, mass: 0.6}});
const center: React.CSSProperties = {justifyContent: 'center', alignItems: 'center', flexDirection: 'column'};
const big = (size: number, color = colors.text): React.CSSProperties => ({
  fontFamily: fonts.sans, fontWeight: 900, fontSize: size, color, letterSpacing: -3, lineHeight: 1, textAlign: 'center',
});

// Simple flat "person" made of a head and shoulders.
const Person: React.FC<{color: string; scale?: number; opacity?: number; style?: React.CSSProperties}> = ({color, scale = 1, opacity = 1, style}) => (
  <div style={{width: 120 * scale, height: 170 * scale, position: 'relative', opacity, ...style}}>
    <div style={{position: 'absolute', left: 30 * scale, top: 0, width: 60 * scale, height: 60 * scale, borderRadius: '50%', background: color}} />
    <div style={{position: 'absolute', left: 0, top: 70 * scale, width: 120 * scale, height: 100 * scale, borderRadius: `${60 * scale}px ${60 * scale}px 16px 16px`, background: color}} />
  </div>
);

const StepCard: React.FC<{f: number; n: number; label: string; color: string; sub: string}> = ({f, n, label, color, sub}) => {
  const s = pop(f);
  const s2 = pop(f, 6);
  return (
    <AbsoluteFill style={center}>
      <div style={{width: 300, height: 300, borderRadius: '50%', background: color, ...center, display: 'flex', transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [-30, 0])}deg)`}}>
        <div style={big(220, colors.bg)}>{n}</div>
      </div>
      <div style={{...big(150), marginTop: 50, transform: `translateY(${interpolate(s2, [0, 1], [80, 0])}px)`, opacity: s2}}>{label}</div>
      <div style={{fontFamily: fonts.sans, fontWeight: 700, fontSize: 52, color: colors.muted, marginTop: 24, opacity: s2}}>{sub}</div>
    </AbsoluteFill>
  );
};

const Losing: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 160px)', gap: 30}}>
      {Array.from({length: 12}).map((_, i) => {
        const gone = interpolate(f, [12 + (i % 7) * 3, 20 + (i % 7) * 3], [1, 0.12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return <Person key={i} color={gone > 0.5 ? colors.blueText : colors.surface2} opacity={gone} style={{transform: `translateY(${(1 - gone) * 40}px)`}} />;
      })}
    </div>
    <div style={{...big(96, colors.danger), marginTop: 60, opacity: pop(f, 8)}}>-9 listeners</div>
  </AbsoluteFill>
);

const FiveSeconds: React.FC<ShotProps> = ({f}) => {
  const p = interpolate(f, [0, 36], [0, 1], {extrapolateRight: 'clamp', easing: ease});
  const n = Math.max(1, 5 - Math.floor(p * 5));
  const R = 260, C = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={center}>
      <svg width={640} height={640} style={{position: 'absolute'}}>
        <circle cx={320} cy={320} r={R} stroke={colors.surface2} strokeWidth={40} fill="none" />
        <circle cx={320} cy={320} r={R} stroke={colors.speak} strokeWidth={40} fill="none" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * p} transform="rotate(-90 320 320)" />
      </svg>
      <div style={{...big(340, colors.speak), transform: `scale(${pop(f)})`}}>{n}</div>
    </AbsoluteFill>
  );
};

const TheFix: React.FC<ShotProps> = ({f}) => {
  const s = pop(f, 0, 8);
  return (
    <AbsoluteFill style={center}>
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const d = interpolate(f, [0, 14], [120, 420], {extrapolateRight: 'clamp', easing: ease});
        return <div key={i} style={{position: 'absolute', width: 26, height: 90, borderRadius: 13, background: colors.bg, opacity: interpolate(f, [8, 22], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) rotate(${a + Math.PI / 2}rad)`}} />;
      })}
      <div style={{...big(190, colors.bg), transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [12, -4])}deg)`}}>THE FIX</div>
    </AbsoluteFill>
  );
};

const Answer: React.FC<ShotProps> = ({f}) => <StepCard f={f} n={1} label="ANSWER" color={colors.speak} sub="say it first" />;

const OneSentence: React.FC<ShotProps> = ({f}) => {
  const s = pop(f);
  const typed = 'My point is…';
  const chars = Math.floor(interpolate(f, [4, 20], [0, typed.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill style={center}>
      <div style={{background: colors.text, borderRadius: 60, padding: '70px 80px', transform: `scale(${s})`, position: 'relative', width: 760}}>
        <div style={{fontFamily: fonts.serif, fontWeight: 700, fontSize: 96, color: colors.bg}}>{typed.slice(0, chars)}<span style={{opacity: f % 10 < 5 ? 1 : 0}}>|</span></div>
        <div style={{position: 'absolute', left: 120, bottom: -60, width: 0, height: 0, borderLeft: '40px solid transparent', borderRight: '40px solid transparent', borderTop: `70px solid ${colors.text}`}} />
      </div>
    </AbsoluteFill>
  );
};

const OneLine: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <div style={big(130, colors.blueText)}>ONE</div>
    <div style={{...big(170), transform: `scale(${pop(f, 3, 7)})`}}>sentence.</div>
    <div style={{width: interpolate(f, [6, 18], [0, 700], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}), height: 22, borderRadius: 11, background: colors.speak, marginTop: 30}} />
  </AbsoluteFill>
);

const Example: React.FC<ShotProps> = ({f}) => <StepCard f={f} n={2} label="EXAMPLE" color={colors.blueText} sub="a real moment" />;

const JustOne: React.FC<ShotProps> = ({f}) => {
  const strike = interpolate(f, [6, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={center}>
      <div style={{display: 'flex', gap: 60, alignItems: 'center'}}>
        <div style={{...big(320, colors.reward), transform: `scale(${pop(f)})`}}>1</div>
        {[2, 3].map((n) => (
          <div key={n} style={{position: 'relative'}}>
            <div style={{...big(220, colors.muted), opacity: 1 - strike * 0.6}}>{n}</div>
            <div style={{position: 'absolute', left: -20, top: 100, height: 22, width: 170 * strike, background: colors.danger, borderRadius: 11, transform: 'rotate(-20deg)'}} />
          </div>
        ))}
      </div>
      <div style={{...big(84), marginTop: 50, opacity: pop(f, 8)}}>not three.</div>
    </AbsoluteFill>
  );
};

const Takeaway: React.FC<ShotProps> = ({f}) => <StepCard f={f} n={3} label="TAKEAWAY" color={colors.reward} sub="land it" />;

const WhyMatters: React.FC<ShotProps> = ({f}) => {
  const hit = pop(f, 10, 8);
  const x = interpolate(f, [0, 10], [-700, 0], {extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  return (
    <AbsoluteFill style={center}>
      {[300, 220, 140, 60].map((r, i) => (
        <div key={r} style={{position: 'absolute', width: r * 2, height: r * 2, borderRadius: '50%', background: i % 2 ? colors.text : colors.dangerFill, transform: `scale(${1 + (f > 10 ? (1 - hit) * 0.15 : 0)})`}} />
      ))}
      <div style={{position: 'absolute', width: 420, height: 18, background: colors.speak, borderRadius: 9, transform: `translateX(${x - 200}px) rotate(-12deg)`}} />
      <div style={{...big(110, colors.text), position: 'absolute', top: 330, opacity: hit}}>why it matters</div>
    </AbsoluteFill>
  );
};

const Stack: React.FC<{f: number; upto: number}> = ({f, upto}) => {
  const items = [
    {t: 'Answer', c: colors.speak},
    {t: 'Example', c: colors.blueText},
    {t: 'Takeaway', c: colors.reward},
  ];
  return (
    <AbsoluteFill style={{...center, gap: 36}}>
      {items.map((it, i) => {
        const on = i < upto;
        const isNew = i === upto - 1;
        const s = isNew ? pop(f, 0, 8) : 1;
        return (
          <div key={it.t} style={{display: 'flex', alignItems: 'center', gap: 36, width: 780, padding: '34px 44px', borderRadius: 40,
            background: on ? it.c : colors.surface, transform: `scale(${on ? s : 0.92})`, opacity: on ? 1 : 0.5}}>
            <div style={{...big(110, on ? colors.bg : colors.muted), width: 90}}>{i + 1}</div>
            <div style={{...big(104, on ? colors.bg : colors.muted), textAlign: 'left', letterSpacing: -2}}>{it.t}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const ThatsIt: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
      {[['A', colors.speak], ['E', colors.blueText], ['T', colors.reward]].map(([l, c], i) => (
        <React.Fragment key={l}>
          {i > 0 && <div style={big(110, colors.muted)}>→</div>}
          <div style={{width: 200, height: 200, borderRadius: 50, background: c, display: 'flex', ...center, transform: `scale(${pop(f, i * 3)})`}}>
            <div style={big(140, colors.bg)}>{l}</div>
          </div>
        </React.Fragment>
      ))}
    </div>
    <div style={{width: 170, height: 170, borderRadius: '50%', background: colors.reward, display: 'flex', ...center, marginTop: 80, transform: `scale(${pop(f, 10, 7)})`}}>
      <div style={big(120, colors.bg)}>✓</div>
    </div>
  </AbsoluteFill>
);

const Phone: React.FC<{children: React.ReactNode; f: number}> = ({children, f}) => (
  <div style={{width: 560, height: 1000, borderRadius: 80, background: colors.surface, border: `14px solid ${colors.surface2}`, display: 'flex', ...center,
    transform: `translateY(${interpolate(pop(f, 0, 12), [0, 1], [500, 0])}px) rotate(${interpolate(pop(f, 0, 12), [0, 1], [8, -2])}deg)`}}>
    {children}
  </div>
);

const PracticeFree: React.FC<ShotProps> = ({f}) => {
  const p = interpolate(f, [4, 30], [0, 0.7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const R = 170, C = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={center}>
      <Phone f={f}>
        <Img src={staticFile('logo.png')} style={{width: 120, marginBottom: 30}} />
        <div style={{position: 'relative', width: 400, height: 400, display: 'flex', ...center}}>
          <svg width={400} height={400} style={{position: 'absolute'}}>
            <circle cx={200} cy={200} r={R} stroke={colors.surface2} strokeWidth={26} fill="none" />
            <circle cx={200} cy={200} r={R} stroke={colors.blue} strokeWidth={26} fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} transform="rotate(-90 200 200)" />
          </svg>
          <div style={big(110)}>0:{String(Math.floor(p * 60)).padStart(2, '0')}</div>
        </div>
        <div style={{fontFamily: fonts.sans, fontWeight: 800, fontSize: 44, color: colors.speak, marginTop: 30}}>FREE</div>
      </Phone>
    </AbsoluteFill>
  );
};

const OneMinuteDay: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 104px)', gap: 16}}>
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
        const s = pop(f, 2 + i * 2, 9);
        return (
          <div key={i} style={{height: 150, borderRadius: 26, background: s > 0.5 ? colors.reward : colors.surface, display: 'flex', ...center, transform: `scale(${0.7 + s * 0.3})`}}>
            <div style={big(54, colors.bg)}>{d}</div>
            <div style={{...big(40, colors.bg), marginTop: 8}}>✓</div>
          </div>
        );
      })}
    </div>
    <div style={{...big(120), marginTop: 70}}>1 min / day</div>
    <div style={{fontFamily: fonts.sans, fontWeight: 800, fontSize: 60, color: colors.blueText, marginTop: 24, opacity: pop(f, 14)}}>{WORDMARK}</div>
  </AbsoluteFill>
);

const SHOTS: Shot[] = [
  {at: 0.0, bg: colors.bg, C: Losing},
  {at: 1.25, bg: colors.surface, C: FiveSeconds},
  {at: 2.6, bg: colors.speak, C: TheFix},
  {at: 3.6, bg: colors.bg, C: Answer},
  {at: 4.75, bg: colors.blue, C: OneSentence},
  {at: 5.75, bg: colors.bg, C: OneLine},
  {at: 6.8, bg: colors.surface, C: Example},
  {at: 8.0, bg: colors.bg, C: JustOne},
  {at: 8.9, bg: colors.surface, C: Takeaway},
  {at: 9.95, bg: colors.bg, C: WhyMatters},
  {at: 11.55, bg: colors.bg, C: ({f}) => <Stack f={f} upto={1} />},
  {at: 12.4, bg: colors.bg, C: ({f}) => <Stack f={f} upto={2} />},
  {at: 13.03, bg: colors.bg, C: ({f}) => <Stack f={f} upto={3} />},
  {at: 13.7, bg: colors.blue, C: ThatsIt},
  {at: 14.42, bg: colors.bg, C: PracticeFree},
  {at: 15.4, bg: colors.surface, C: OneMinuteDay},
];
const END_AT = 16.4;

// Punch-in zoom + white flash at the start of each cut, then a slow push.
const Punch: React.FC<{children: React.ReactNode; bg: string}> = ({children, bg}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f, fps: EDU_FPS, config: {damping: 14, mass: 0.5}});
  const scale = interpolate(s, [0, 1], [1.22, 1]) * (1 + f * 0.0025);
  const flash = interpolate(f, [0, 4], [0.55, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: bg}}>
      <AbsoluteFill style={{transform: `scale(${scale})`}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{C: React.FC<ShotProps>}> = ({C}) => <C f={useCurrentFrame()} />;

const BottomCaption: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / EDU_FPS) * 1000;
  if (ms >= END_AT * 1000) return null;
  const c = captions.find((x) => ms >= x.startMs && ms < x.endMs);
  if (!c) return null;
  const local = frame - Math.round((c.startMs / 1000) * EDU_FPS);
  const s = spring({frame: local, fps: EDU_FPS, config: {damping: 9, mass: 0.5}});
  const key = /answer|example|takeaway|one|five|free/i.test(c.text);
  return (
    <div style={{position: 'absolute', left: 80, right: 160, top: 1330, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 900, fontSize: 104,
      color: key ? colors.speak : '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.35)',
      transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`}}>
      {c.text.replace(/[,.]+$/, '')}
    </div>
  );
};

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, top: 0, height: 12, width: `${(frame / answerFirstDuration) * 100}%`, background: colors.speak}} />;
};

export const AnswerFirst: React.FC<{withMusic: boolean}> = ({withMusic}) => {
  const f = (s: number) => Math.round(s * EDU_FPS);
  return (
    <AbsoluteFill style={{background: colors.bg}}>
      {SHOTS.map((sh, i) => {
        const next = i + 1 < SHOTS.length ? SHOTS[i + 1].at : END_AT;
        return (
          <Sequence key={i} from={f(sh.at)} durationInFrames={f(next) - f(sh.at)}>
            <Punch bg={sh.bg}><ShotView C={sh.C} /></Punch>
          </Sequence>
        );
      })}
      <Sequence from={f(END_AT)}>
        <Punch bg={colors.bg}><EndCard /></Punch>
      </Sequence>
      <BottomCaption />
      <Progress />
      {withMusic ? <Audio src={staticFile('audio/huss-fast-beat.mp3')} volume={0.16} /> : null}
      <Audio src={staticFile('audio/edu-answerfirst-vo.mp3')} />
    </AbsoluteFill>
  );
};
