import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {colors, fonts, WORDMARK} from '../brand/brand';
import type {Caption} from '../reel/Reel';
import {EndCard} from '../huss/HussVideo';
import captionsJson from './dodgeCaptions.json';

/**
 * Informational reel: "The Artful Dodge". Why listeners miss it when politicians answer a
 * different question, what the research found, and how to spot (and avoid) it.
 * Source: Rogers & Norton (2011), "The Artful Dodger", Journal of Experimental Psychology: Applied.
 * Voiceover: ElevenLabs, voice "Duke" (the workspace's cloned voice), eleven_v4.
 * Word captions come from the timings ElevenLabs returned with the voiceover.
 */
export const DODGE_FPS = 30;
const END_AT = 36.45;
const END_CARD_SECONDS = 3;
export const dodgeDuration = Math.round((END_AT + END_CARD_SECONDS) * DODGE_FPS);
const captions = captionsJson as Caption[];

const SOURCE = 'Rogers & Norton, 2011 · J. Exp. Psychology: Applied';

type ShotProps = {f: number};
type Shot = {at: number; bg: string; C: React.FC<ShotProps>};

const ease = Easing.bezier(0.2, 0.9, 0.2, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pop = (f: number, delay = 0, damping = 10) => spring({frame: f - delay, fps: DODGE_FPS, config: {damping, mass: 0.6}});
// Content sits above the caption band (captions live around y=1330).
const center: React.CSSProperties = {justifyContent: 'center', alignItems: 'center', flexDirection: 'column', paddingBottom: 300};
const big = (size: number, color = colors.text): React.CSSProperties => ({
  fontFamily: fonts.sans, fontWeight: 900, fontSize: size, color, letterSpacing: -3, lineHeight: 1, textAlign: 'center',
});
const label = (size: number, color = colors.muted): React.CSSProperties => ({fontFamily: fonts.sans, fontWeight: 700, fontSize: size, color, textAlign: 'center'});

const Person: React.FC<{color: string; scale?: number; opacity?: number; style?: React.CSSProperties}> = ({color, scale = 1, opacity = 1, style}) => (
  <div style={{width: 120 * scale, height: 170 * scale, position: 'relative', opacity, ...style}}>
    <div style={{position: 'absolute', left: 30 * scale, top: 0, width: 60 * scale, height: 60 * scale, borderRadius: '50%', background: color}} />
    <div style={{position: 'absolute', left: 0, top: 70 * scale, width: 120 * scale, height: 100 * scale, borderRadius: `${60 * scale}px ${60 * scale}px 16px 16px`, background: color}} />
  </div>
);

const Podium: React.FC<{color: string; scale?: number; tag?: string}> = ({color, scale = 1, tag}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <Person color={color} scale={scale} />
    <div style={{width: 230 * scale, height: 210 * scale, marginTop: -40 * scale, borderRadius: 20 * scale, background: colors.surface2, borderTop: `${14 * scale}px solid ${color}`, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      {tag ? <div style={{...big(44 * scale, color), letterSpacing: 0}}>{tag}</div> : null}
    </div>
  </div>
);

const QCard: React.FC<{text: string; color?: string; style?: React.CSSProperties; size?: number}> = ({text, color = colors.speak, style, size = 64}) => (
  <div style={{background: color, borderRadius: 36, padding: '30px 46px', ...style}}>
    <div style={{...big(size, colors.bg), letterSpacing: -1}}>{text}</div>
  </div>
);

const SourceTag: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', top: 230, left: 0, right: 0, ...label(34, colors.muted), opacity: interpolate(f, [6, 14], [0, 0.9], clamp)}}>{SOURCE}</div>
);

// 1. "Politicians dodge questions all the time."
const Dodge: React.FC<ShotProps> = ({f}) => {
  const fly = interpolate(f, [4, 26], [-700, 900], {...clamp, easing: Easing.inOut(Easing.quad)});
  const lean = interpolate(f, [10, 18, 34, 44], [0, -1, -1, 0], clamp);
  return (
    <AbsoluteFill style={center}>
      <div style={{...big(150, colors.speak), marginBottom: 80, transform: `scale(${pop(f, 0, 8)})`}}>THE DODGE</div>
      <div style={{position: 'relative', width: 900, height: 520, display: 'flex', justifyContent: 'center', alignItems: 'flex-end'}}>
        <div style={{transform: `translateX(${lean * 230}px) rotate(${lean * 14}deg)`}}>
          <Podium color={colors.blueText} scale={1.3} />
        </div>
        <QCard text="Q?" style={{position: 'absolute', top: 60, left: 450, transform: `translateX(${fly - 120}px) rotate(${f * 6}deg)`}} size={90} />
      </div>
    </AbsoluteFill>
  );
};

// 2. "And most of us never notice."
const NeverNotice: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 170px)', gap: 30}}>
      {Array.from({length: 8}).map((_, i) => {
        const s = pop(f, 2 + i * 2, 9);
        return (
          <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{...big(56, colors.reward), transform: `scale(${s})`, marginBottom: 10}}>👍</div>
            <Person color={colors.blueText} scale={0.9} />
          </div>
        );
      })}
    </div>
    <div style={{...big(96), marginTop: 60, opacity: pop(f, 10)}}>“Sounds good.”</div>
  </AbsoluteFill>
);

// 3. "Harvard researchers showed people..."
const Study: React.FC<ShotProps> = ({f}) => {
  const n = Math.round(interpolate(f, [4, 30], [0, 1139], {...clamp, easing: ease}));
  return (
    <AbsoluteFill style={center}>
      <SourceTag f={f} />
      <div style={{...label(64, colors.blueText), fontWeight: 800, letterSpacing: 6, transform: `scale(${pop(f)})`}}>HARVARD STUDY</div>
      <div style={{...big(260), marginTop: 30, fontVariantNumeric: 'tabular-nums'}}>{n.toLocaleString('en-US')}</div>
      <div style={{...label(60, colors.text), marginTop: 10, opacity: pop(f, 8)}}>people · 4 experiments</div>
    </AbsoluteFill>
  );
};

// 4. "...a mock debate where the speaker"
const Debate: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <div style={{...big(110), marginBottom: 70, opacity: pop(f)}}>MOCK DEBATE</div>
    <div style={{display: 'flex', gap: 140, alignItems: 'flex-end'}}>
      <div style={{transform: `translateX(${interpolate(pop(f, 0, 12), [0, 1], [-600, 0])}px)`}}><Podium color={colors.blueText} scale={1.15} tag="A" /></div>
      <div style={{transform: `translateX(${interpolate(pop(f, 4, 12), [0, 1], [600, 0])}px)`}}><Podium color={colors.danger} scale={1.15} tag="B" /></div>
    </div>
  </AbsoluteFill>
);

// 5. "...answered a different, similar question."
const Swap: React.FC<ShotProps> = ({f}) => {
  const s2 = pop(f, 14, 9);
  return (
    <AbsoluteFill style={center}>
      <div style={{...label(52), marginBottom: 20}}>ASKED</div>
      <QCard text="Your plan for health care?" style={{transform: `scale(${pop(f)})`}} />
      <div style={{...big(130, colors.muted), margin: '40px 0', opacity: s2}}>≈</div>
      <div style={{...label(52), marginBottom: 20, opacity: s2}}>ANSWERED</div>
      <QCard text="Your view on drug policy?" color={colors.blueText} style={{transform: `scale(${s2}) rotate(${interpolate(s2, [0, 1], [-8, 0])}deg)`}} />
    </AbsoluteFill>
  );
};

// 6. "Most viewers missed it."
const Missed: React.FC<ShotProps> = ({f}) => {
  const s = pop(f, 0, 7);
  return (
    <AbsoluteFill style={center}>
      <div style={{display: 'flex', gap: 40, marginBottom: 70}}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{width: 190, height: 120, borderRadius: '50%', background: colors.text, display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `scaleY(${interpolate(f, [16 + i * 2, 20 + i * 2, 24 + i * 2], [1, 0.1, 1], clamp)})`}}>
            <div style={{width: 70, height: 70, borderRadius: '50%', background: colors.bg}} />
          </div>
        ))}
      </div>
      <div style={{...big(190, colors.bg), background: colors.speak, padding: '20px 50px', borderRadius: 30, transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [10, -3])}deg)`}}>MISSED IT</div>
    </AbsoluteFill>
  );
};

// 7. "And they rated the dodger just as highly as someone who actually answered."
const Ratings: React.FC<ShotProps> = ({f}) => {
  const rows = [
    {who: 'Dodged', c: colors.danger, d: 0},
    {who: 'Answered', c: colors.reward, d: 36},
  ];
  return (
    <AbsoluteFill style={center}>
      <div style={{...big(96), marginBottom: 70}}>Viewer rating</div>
      {rows.map((r) => (
        <div key={r.who} style={{display: 'flex', alignItems: 'center', gap: 40, width: 900, marginBottom: 46, opacity: pop(f, r.d)}}>
          <div style={{...big(64, r.c), width: 330, textAlign: 'left', letterSpacing: -1}}>{r.who}</div>
          <div style={{display: 'flex', gap: 14}}>
            {[0, 1, 2, 3, 4].map((i) => {
              const on = i < 4;
              const s = pop(f, r.d + 4 + i * 3, 9);
              return <div key={i} style={{...big(92, on ? colors.speak : colors.surface2), transform: `scale(${s})`}}>★</div>;
            })}
          </div>
        </div>
      ))}
      <div style={{...big(120, colors.speak), marginTop: 30, transform: `scale(${pop(f, 64, 8)})`}}>= SAME</div>
    </AbsoluteFill>
  );
};

// 8. "But when the real question stayed on screen,"
const OnScreen: React.FC<ShotProps> = ({f}) => {
  const banner = pop(f, 10, 11);
  return (
    <AbsoluteFill style={center}>
      <div style={{width: 880, height: 600, borderRadius: 40, background: colors.surface, border: `16px solid ${colors.surface2}`, position: 'relative', overflow: 'hidden', transform: `scale(${pop(f, 0, 12)})`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', gap: 120}}>
          <Podium color={colors.blueText} scale={0.9} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: colors.speak, display: 'flex', alignItems: 'center', paddingLeft: 40, transform: `translateY(${interpolate(banner, [0, 1], [160, 0])}px)`}}>
          <div style={{...big(52, colors.bg), letterSpacing: -1, textAlign: 'left'}}>Q: Your plan for health care?</div>
        </div>
        <div style={{position: 'absolute', top: 28, left: 30, ...label(36, colors.danger), fontWeight: 900}}>● LIVE</div>
      </div>
      <div style={{...big(84), marginTop: 60, opacity: banner}}>question stays on screen</div>
    </AbsoluteFill>
  );
};

// 9. "spotting the dodge jumped from 39% to 88%."
const Jump: React.FC<ShotProps> = ({f}) => {
  const H = 420;
  const a = interpolate(f, [8, 30], [0, 0.39], {...clamp, easing: ease});
  const b = interpolate(f, [86, 112], [0, 0.88], {...clamp, easing: ease});
  const bars = [
    {v: a, c: colors.muted, t: 'Question hidden'},
    {v: b, c: colors.reward, t: 'Question on screen'},
  ];
  return (
    <AbsoluteFill style={center}>
      <SourceTag f={f} />
      <div style={{...big(84), marginBottom: 50}}>Dodges spotted</div>
      <div style={{display: 'flex', gap: 90, alignItems: 'flex-end', height: H + 120}}>
        {bars.map((bar) => (
          <div key={bar.t} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 300}}>
            <div style={{...big(120, bar.c), marginBottom: 20, opacity: bar.v > 0.01 ? 1 : 0, fontVariantNumeric: 'tabular-nums'}}>{Math.round(bar.v * 100)}%</div>
            <div style={{width: 260, height: H * bar.v, borderRadius: '30px 30px 0 0', background: bar.c}} />
          </div>
        ))}
      </div>
      <div style={{display: 'flex', gap: 90, borderTop: `8px solid ${colors.surface2}`, paddingTop: 20}}>
        {bars.map((bar) => <div key={bar.t} style={{...label(42, colors.text), width: 300}}>{bar.t}</div>)}
      </div>
    </AbsoluteFill>
  );
};

// 10. "So here's your defense."
const Defense: React.FC<ShotProps> = ({f}) => {
  const s = pop(f, 0, 8);
  return (
    <AbsoluteFill style={center}>
      <svg width={420} height={480} viewBox="0 0 100 115" style={{transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [-20, 0])}deg)`}}>
        <path d="M50 4 L92 18 V54 C92 82 72 102 50 111 C28 102 8 82 8 54 V18 Z" fill={colors.bg} />
        <path d="M32 58 L45 71 L70 44" stroke={colors.speak} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={70} strokeDashoffset={interpolate(f, [8, 20], [70, 0], clamp)} />
      </svg>
      <div style={{...big(130, colors.bg), marginTop: 40, opacity: pop(f, 6)}}>YOUR DEFENSE</div>
    </AbsoluteFill>
  );
};

// 11. "Hold the question in your head."
const HoldIt: React.FC<ShotProps> = ({f}) => {
  const drop = pop(f, 6, 11);
  return (
    <AbsoluteFill style={center}>
      <div style={{position: 'relative', width: 620, height: 640}}>
        <div style={{position: 'absolute', left: 70, top: 120, width: 480, height: 480, borderRadius: '50%', background: colors.blueText}} />
        <div style={{position: 'absolute', left: 150, top: 540, width: 320, height: 100, borderRadius: '40px 40px 0 0', background: colors.blueText}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: interpolate(drop, [0, 1], [-260, 300]), display: 'flex', justifyContent: 'center'}}>
          <QCard text="Health care?" size={60} style={{transform: `rotate(${interpolate(drop, [0, 1], [-14, 0])}deg)`}} />
        </div>
      </div>
      <div style={{...big(100), marginTop: 60, opacity: pop(f, 12)}}>Hold the question</div>
    </AbsoluteFill>
  );
};

// 12. "Then ask: did they actually answer it?"
const DidThey: React.FC<ShotProps> = ({f}) => {
  const verdict = pop(f, 40, 8);
  return (
    <AbsoluteFill style={center}>
      <div style={{...big(120), transform: `scale(${pop(f)})`}}>Did they</div>
      <div style={{...big(150, colors.speak), transform: `scale(${pop(f, 4)})`}}>actually</div>
      <div style={{...big(120), transform: `scale(${pop(f, 8)})`}}>answer it?</div>
      <div style={{display: 'flex', gap: 60, marginTop: 70}}>
        <div style={{width: 200, height: 200, borderRadius: 50, background: colors.surface2, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: 0.6}}>
          <div style={big(130, colors.muted)}>✓</div>
        </div>
        <div style={{width: 200, height: 200, borderRadius: 50, background: colors.dangerFill, display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `scale(${0.8 + verdict * 0.25})`}}>
          <div style={big(130, colors.text)}>✕</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 13. "And when it's your turn to speak?"
const YourTurn: React.FC<ShotProps> = ({f}) => {
  const s = pop(f, 0, 9);
  return (
    <AbsoluteFill style={center}>
      <svg width={260} height={420} viewBox="0 0 60 100" style={{transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [30, 0])}deg)`}}>
        <rect x={15} y={4} width={30} height={52} rx={15} fill={colors.text} />
        <path d="M8 40 C8 62 52 62 52 40" stroke={colors.text} strokeWidth={6} fill="none" strokeLinecap="round" />
        <rect x={27} y={60} width={6} height={22} fill={colors.text} />
        <rect x={14} y={82} width={32} height={6} rx={3} fill={colors.text} />
      </svg>
      <div style={{...big(150), marginTop: 40, opacity: pop(f, 6)}}>YOUR TURN</div>
    </AbsoluteFill>
  );
};

// 14. "Answer first. Then make your point."
const AnswerThenPoint: React.FC<ShotProps> = ({f}) => {
  const items = [
    {t: 'Answer it', c: colors.speak, d: 0},
    {t: 'Then your point', c: colors.reward, d: 34},
  ];
  return (
    <AbsoluteFill style={{...center, gap: 40}}>
      {items.map((it, i) => {
        const s = pop(f, it.d, 8);
        return (
          <div key={it.t} style={{display: 'flex', alignItems: 'center', gap: 36, width: 860, padding: '40px 50px', borderRadius: 44, background: it.c,
            transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`, opacity: s}}>
            <div style={{...big(120, colors.bg), width: 90}}>{i + 1}</div>
            <div style={{...big(100, colors.bg), textAlign: 'left', letterSpacing: -2}}>{it.t}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 15. "Practice one minute a day with SimplyArticulate."
const OneMinuteDay: React.FC<ShotProps> = ({f}) => (
  <AbsoluteFill style={center}>
    <Img src={staticFile('logo.png')} style={{width: 150, marginBottom: 50, transform: `scale(${pop(f)})`}} />
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 104px)', gap: 16}}>
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
        const s = pop(f, 2 + i * 2, 9);
        return (
          <div key={i} style={{height: 150, borderRadius: 26, background: s > 0.5 ? colors.reward : colors.surface2, display: 'flex', ...center, paddingBottom: 0, transform: `scale(${0.7 + s * 0.3})`}}>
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

// Shot start times line up with the voiceover word timings.
const SHOTS: Shot[] = [
  {at: 0.0, bg: colors.bg, C: Dodge},
  {at: 2.85, bg: colors.surface, C: NeverNotice},
  {at: 4.8, bg: colors.bg, C: Study},
  {at: 6.6, bg: colors.surface, C: Debate},
  {at: 8.05, bg: colors.bg, C: Swap},
  {at: 10.55, bg: colors.blue, C: Missed},
  {at: 12.15, bg: colors.bg, C: Ratings},
  {at: 16.35, bg: colors.bg, C: OnScreen},
  {at: 18.65, bg: colors.bg, C: Jump},
  {at: 23.25, bg: colors.reward, C: Defense},
  {at: 24.65, bg: colors.bg, C: HoldIt},
  {at: 26.5, bg: colors.surface, C: DidThey},
  {at: 29.25, bg: colors.blue, C: YourTurn},
  {at: 31.0, bg: colors.bg, C: AnswerThenPoint},
  {at: 33.7, bg: colors.surface, C: OneMinuteDay},
];

// Punch-in zoom + white flash at the start of each cut, then a slow push.
const Punch: React.FC<{children: React.ReactNode; bg: string}> = ({children, bg}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f, fps: DODGE_FPS, config: {damping: 14, mass: 0.5}});
  const scale = interpolate(s, [0, 1], [1.18, 1]) * (1 + f * 0.0018);
  const flash = interpolate(f, [0, 4], [0.45, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: bg}}>
      <AbsoluteFill style={{transform: `scale(${scale})`}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{C: React.FC<ShotProps>}> = ({C}) => <C f={useCurrentFrame()} />;

const KEY_WORDS = /^(dodge|notice|harvard|missed|dodger|highly|screen|39%|88%|defense|head|actually|answer|first|point|speak|simplyarticulate)/i;

const BottomCaption: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / DODGE_FPS) * 1000;
  if (ms >= END_AT * 1000) return null;
  const c = captions.find((x) => ms >= x.startMs && ms < x.endMs);
  if (!c) return null;
  const local = frame - Math.round((c.startMs / 1000) * DODGE_FPS);
  const s = spring({frame: local, fps: DODGE_FPS, config: {damping: 9, mass: 0.5}});
  return (
    <div style={{position: 'absolute', left: 80, right: 160, top: 1330, textAlign: 'center', fontFamily: fonts.sans, fontWeight: 900, fontSize: 104,
      color: KEY_WORDS.test(c.text) ? colors.speak : '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.35)',
      transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`}}>
      {c.text.replace(/[,.:]+$/, '')}
    </div>
  );
};

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, top: 0, height: 12, width: `${(frame / dodgeDuration) * 100}%`, background: colors.speak}} />;
};

export const ArtfulDodge: React.FC<{withMusic: boolean}> = ({withMusic}) => {
  const f = (s: number) => Math.round(s * DODGE_FPS);
  return (
    <AbsoluteFill style={{background: colors.bg}}>
      {SHOTS.map((sh, i) => {
        const next = i + 1 < SHOTS.length ? SHOTS[i + 1].at : END_AT;
        return (
          <Sequence key={i} from={f(sh.at)} durationInFrames={f(next) - f(sh.at)} name={sh.C.name || `Shot ${i + 1}`}>
            <Punch bg={sh.bg}><ShotView C={sh.C} /></Punch>
          </Sequence>
        );
      })}
      <Sequence from={f(END_AT)} name="EndCard">
        <Punch bg={colors.bg}><EndCard /></Punch>
      </Sequence>
      <BottomCaption />
      <Progress />
      {withMusic ? <Audio src={staticFile('audio/huss-fast-beat.mp3')} volume={0.1} loop /> : null}
      <Audio src={staticFile('audio/dodge-vo.mp3')} />
    </AbsoluteFill>
  );
};
