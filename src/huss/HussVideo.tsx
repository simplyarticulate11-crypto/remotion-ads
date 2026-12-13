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
import type {Caption} from '../reel/Reel';
import {Blox, BloxPose} from './Blox';
import {Room, Town} from './Town';
import hussVoCaptions from './hussVoCaptions.json';

/**
 * "In this town everybody... except me. HUSS HUSS HUSS." meme format, rebuilt with original art.
 * Script lines carry their own timing; with a real voiceover, pass word timings in `captions`.
 */
export type ScriptLine = {at: number; end: number; text: string; scene: Scene};
type Scene = 'town' | 'huss' | 'windows' | 'alone' | 'exceptme' | 'room' | 'end';

export type HussProps = {
  lines: ScriptLine[];
  voiceoverSrc?: string;
  musicSrc?: string;
  musicVolume?: number;
  captions?: Caption[];
};

export const HUSS_FPS = 30;

export const hussDefaults: HussProps = {
  musicSrc: 'audio/huss-beat.wav',
  musicVolume: 0.16,
  voiceoverSrc: 'audio/huss-vo.mp3',
  // Word timings returned by ElevenLabs for the voiceover (voice: Marcus, eleven_v4).
  captions: hussVoCaptions,
  lines: [
    {at: 0.0, end: 4.9, scene: 'town', text: 'In this town, everybody says "um"… except me.'},
    {at: 5.0, end: 7.0, scene: 'huss', text: 'HUSS! HUSS! HUSS!'},
    {at: 7.05, end: 11.6, scene: 'windows', text: 'Every single meeting, somebody rambles. Like, like, like.'},
    {at: 11.7, end: 14.8, scene: 'alone', text: 'Nobody practices speaking. Not even one minute.'},
    {at: 14.85, end: 15.8, scene: 'exceptme', text: 'Except me.'},
    {at: 15.85, end: 20.9, scene: 'room', text: 'I spin a topic. I talk for sixty seconds. I fix one thing.'},
    {at: 21.0, end: 22.9, scene: 'huss', text: 'HUSS! HUSS! HUSS!'},
    {at: 23.0, end: 25.8, scene: 'end', text: 'SimplyArticulate. Link in bio.'},
  ],
};

export const hussDuration = (p: HussProps) => Math.round((p.lines[p.lines.length - 1].end + 0.5) * HUSS_FPS);

/** Spread a line's words over its time span, weighted by word length and punctuation pauses. */
export const estimateCaptions = (lines: ScriptLine[]): Caption[] => {
  const out: Caption[] = [];
  for (const l of lines) {
    const words = l.text.split(' ');
    const weights = words.map((w) => w.length + 3 + (/[.,!?…]$/.test(w) ? 4 : 0));
    const total = weights.reduce((a, b) => a + b, 0);
    let t = l.at * 1000;
    const span = (l.end - l.at) * 1000;
    words.forEach((w, i) => {
      const d = (weights[i] / total) * span;
      out.push({text: w, startMs: t, endMs: t + d});
      t += d;
    });
  }
  return out;
};

/** Big single-word caption, the meme's signature look. HUSS words slam in huge. */
export const WordCaption: React.FC<{captions: Caption[]}> = ({captions}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const c = captions.find((x) => ms >= x.startMs && ms < x.endMs);
  if (!c) return null;
  const isHuss = /huss/i.test(c.text);
  const local = frame - Math.round((c.startMs / 1000) * fps);
  const pop = spring({frame: local, fps, config: {damping: 9, mass: 0.5}});
  const filler = /^(like|um)$/i.test(c.text.replace(/[^a-z]/gi, ''));
  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        right: 160,
        top: isHuss ? 250 : 760,
        textAlign: 'center',
        fontFamily: fonts.sans,
        fontWeight: 900,
        fontSize: isHuss ? 210 : 110,
        color: isHuss ? colors.speak : filler ? colors.danger : '#ffffff',
        WebkitTextStroke: isHuss ? '10px #000' : '7px #000',
        paintOrder: 'stroke fill',
        textShadow: '0 10px 0 rgba(0,0,0,0.35)',
        transform: `scale(${interpolate(pop, [0, 1], [isHuss ? 1.8 : 0.6, 1])}) rotate(${isHuss ? (local % 2 ? -3 : 3) : 0}deg)`,
        letterSpacing: isHuss ? 4 : 0,
      }}
    >
      {c.text.replace(/[,.…]+$/, '').replace(/"$/, '"')}
    </div>
  );
};

const sceneAt = (lines: ScriptLine[], t: number): {scene: Scene; start: number} => {
  let cur = lines[0];
  for (const l of lines) if (t >= l.at - 0.1) cur = l;
  return {scene: cur.scene, start: cur.at};
};

const Windows: React.FC<{frame: number}> = ({frame}) => {
  const bubbles = ['um…', 'like…', 'so, uh…', 'basically…', 'like…', 'um…'];
  return (
    <AbsoluteFill style={{background: '#0b1230'}}>
      <div style={{position: 'absolute', inset: '220px 60px 300px 60px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40}}>
        {bubbles.map((b, i) => {
          const show = frame > i * 12;
          const bob = Math.sin(frame / 5 + i) * 6;
          return (
            <div key={i} style={{background: '#dfe7f5', border: '16px solid #2a3550', position: 'relative', overflow: 'hidden'}}>
              {/* office worker block */}
              <div style={{position: 'absolute', left: '38%', bottom: 0, transform: `translateY(${bob}px)`}}>
                <div style={{width: 90, height: 90, background: '#e0a982', border: '4px solid #1a1a1a'}} />
                <div style={{width: 120, height: 120, marginLeft: -15, background: ['#4fc3a1', '#ff8199', '#5ad1ff'][i % 3], border: '4px solid #1a1a1a'}} />
              </div>
              {show ? (
                <div
                  style={{
                    position: 'absolute',
                    top: 18,
                    left: 14,
                    background: '#fff',
                    color: colors.dangerFill,
                    fontFamily: fonts.sans,
                    fontWeight: 900,
                    fontSize: 40,
                    padding: '8px 18px',
                    borderRadius: 24,
                    border: '4px solid #1a1a1a',
                  }}
                >
                  {b}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12}});
  const cta = spring({frame: frame - 10, fps, config: {damping: 10}});
  return (
    <AbsoluteFill style={{background: colors.bg, justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 48, padding: '220px 160px 420px 80px'}}>
      <div style={{textAlign: 'center', transform: `scale(${s})`}}>
        <Img src={staticFile('logo.png')} style={{width: 260, marginBottom: 20}} />
        <div style={{fontFamily: fonts.sans, fontSize: 84, fontWeight: 800, letterSpacing: -2, color: colors.text}}>{WORDMARK}</div>
      </div>
      <div style={{fontFamily: fonts.sans, fontSize: 56, fontWeight: 800, color: '#fff', background: colors.blue, padding: '28px 60px', borderRadius: 999, transform: `scale(${cta})`}}>
        Start my first minute
      </div>
      <div style={{fontFamily: fonts.sans, fontSize: 42, fontWeight: 600, color: colors.text, textAlign: 'center', opacity: interpolate(frame, [18, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
        Free at {URL} · Link in bio
      </div>
    </AbsoluteFill>
  );
};

export const HussVideo: React.FC<HussProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const {scene, start} = sceneAt(props.lines, t);
  const local = t - start;
  const captions = props.captions ?? estimateCaptions(props.lines);

  // Camera per scene.
  let cam = 'scale(1)';
  let charX = 330;
  let charY = 1060;
  let charScale = 1;
  let pose: BloxPose = 'idle';
  let world: React.ReactNode = <Town frame={frame} />;

  if (scene === 'town') {
    const z = interpolate(local, [0, 3], [1, 1.12]);
    cam = `scale(${z})`;
    pose = 'dribble';
    charScale = 0.75;
    charX = 120;
    charY = 1180;
  } else if (scene === 'alone') {
    cam = `scale(${interpolate(local, [0, 3.4], [1.05, 1.2])}) translateY(-40px)`;
    pose = 'dribble';
    charScale = 0.75;
    charX = 120;
    charY = 1180;
  } else if (scene === 'huss' || scene === 'exceptme') {
    const shake = scene === 'huss' ? Math.sin(frame * 2.7) * 10 * ((local % 0.6) < 0.2 ? 1 : 0) : 0;
    cam = `scale(1.9) translate(${shake}px, -170px)`;
    pose = scene === 'huss' ? 'huss' : 'talk';
    charScale = 1;
    charX = 330;
    charY = 1100;
  } else if (scene === 'room') {
    world = <Room frame={frame} fps={fps} timerStart={Math.round(start * fps) + 10} />;
    pose = 'talk';
    charScale = 1.05;
    charX = 40;
    charY = 1000;
  }

  return (
    <AbsoluteFill style={{background: '#070b1c', overflow: 'hidden'}}>
      {props.musicSrc ? <Audio src={staticFile(props.musicSrc)} volume={props.musicVolume ?? 0.35} /> : null}
      {props.voiceoverSrc ? <Audio src={staticFile(props.voiceoverSrc)} /> : null}
      {scene === 'windows' ? (
        <Windows frame={Math.round(local * fps)} />
      ) : scene === 'end' ? (
        <Sequence from={Math.round(start * fps)}>
          <EndCard />
        </Sequence>
      ) : (
        <AbsoluteFill style={{transform: cam, transformOrigin: '50% 62%'}}>
          {world}
          <div style={{position: 'absolute', left: charX, top: charY - 700 * charScale + 520}}>
            <Blox pose={pose} t={local} scale={charScale} />
          </div>
        </AbsoluteFill>
      )}
      {scene === 'end' ? null : <WordCaption captions={captions} />}
    </AbsoluteFill>
  );
};
