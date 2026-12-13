import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {EndCard, HUSS_FPS, WordCaption} from './HussVideo';
import tight from './hussTight.json';

/**
 * Turbo cut: pauses removed from the voiceover and sped up 1.3x (see scripts/tightvo.py),
 * a new shot on every phrase (long phrases split), so the picture changes every 0.4-1.2s.
 */
export type HussTurboProps = {withMusic: boolean};

type Src = {clip: string; from: number; zoom?: number; originY?: string};
const POOLS: Record<string, Src[]> = {
  town: [
    {clip: 'huss3d/1-town.mp4', from: 0.2},
    {clip: 'huss3d/1-town.mp4', from: 2.6, zoom: 1.4, originY: '45%'},
  ],
  huss: [
    {clip: 'huss3d/2b-huss.mp4', from: 1.0},
    {clip: 'huss3d/2b-huss.mp4', from: 2.1, zoom: 1.35, originY: '30%'},
    {clip: 'huss3d/2b-huss.mp4', from: 2.6, zoom: 1.15},
  ],
  meeting: [
    {clip: 'huss3d/3-meeting.mp4', from: 0.3},
    {clip: 'huss3d/3-meeting.mp4', from: 2.2, zoom: 1.5, originY: '30%'},
  ],
  like: [
    {clip: 'huss3d/3-meeting.mp4', from: 4.0, zoom: 1.25},
    {clip: 'huss3d/3-meeting.mp4', from: 4.4, zoom: 1.6, originY: '28%'},
    {clip: 'huss3d/3-meeting.mp4', from: 4.8, zoom: 1.35, originY: '70%'},
  ],
  alone: [
    {clip: 'huss3d/4-alone.mp4', from: 0.2},
    {clip: 'huss3d/1-town.mp4', from: 4.2, zoom: 1.35, originY: '55%'},
    {clip: 'huss3d/4-alone.mp4', from: 2.2, zoom: 1.3, originY: '60%'},
  ],
  me: [{clip: 'huss3d/5b-exceptme.mp4', from: 1.3, zoom: 1.1}],
  room: [
    {clip: 'huss3d/6-practice.mp4', from: 0.2},
    {clip: 'huss3d/6-practice.mp4', from: 2.2, zoom: 1.4, originY: '35%'},
    {clip: 'huss3d/6-practice.mp4', from: 4.0, zoom: 1.15, originY: '70%'},
  ],
};
const PUNCH = new Set(['huss', 'like', 'me']);

type Cut = Src & {at: number; end: number; punch: boolean};
const buildCuts = (): Cut[] => {
  const cuts: Cut[] = [];
  const used: Record<string, number> = {};
  for (const p of tight.phrases) {
    if (p.scene === 'end') break;
    const n = p.end - p.start > 1.3 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const pool = POOLS[p.scene];
      const i = used[p.scene] ?? 0;
      used[p.scene] = i + 1;
      const at = p.start + ((p.end - p.start) * k) / n;
      cuts.push({...pool[i % pool.length], at, end: 0, punch: PUNCH.has(p.scene)});
    }
  }
  cuts.forEach((c, i) => (c.end = i + 1 < cuts.length ? cuts[i + 1].at : END_AT));
  return cuts;
};
const END_AT = tight.phrases[tight.phrases.length - 1].start;
export const HUSS_TURBO_DURATION = Math.round((tight.total + 0.9) * HUSS_FPS);
const CUTS = buildCuts();
const f = (s: number) => Math.round(s * HUSS_FPS);

const Shot: React.FC<{cut: Cut; len: number}> = ({cut, len}) => {
  const frame = useCurrentFrame();
  const base = cut.zoom ?? 1;
  const z = cut.punch
    ? base * interpolate(frame, [0, 4], [1.2, 1], {extrapolateRight: 'clamp'})
    : base * interpolate(frame, [0, len], [1.08, 1]);
  const shake = cut.punch && frame < 5 ? Math.sin(frame * 3.1) * (5 - frame) * 3 : 0;
  return (
    <AbsoluteFill style={{transform: `scale(${z}) translate(${shake}px, ${shake / 2}px)`, transformOrigin: `50% ${cut.originY ?? '50%'}`}}>
      <OffthreadVideo src={staticFile(cut.clip)} muted startFrom={f(cut.from)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
};

const Flash: React.FC<{strength: number}> = ({strength}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{background: '#fff', opacity: interpolate(frame, [0, 3], [strength, 0], {extrapolateRight: 'clamp'})}} />;
};

export const HussRealTurbo: React.FC<HussTurboProps> = ({withMusic}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {withMusic ? <Audio src={staticFile('audio/huss-fast-beat.mp3')} volume={0.3} /> : null}
    <Audio src={staticFile('audio/huss-vo-tight.mp3')} />
    {CUTS.map((c, i) => {
      const len = Math.max(1, f(c.end) - f(c.at));
      return (
        <Sequence key={i} from={f(c.at)} durationInFrames={len}>
          <Shot cut={c} len={len} />
          <Flash strength={c.punch ? 0.4 : 0.15} />
        </Sequence>
      );
    })}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)'}} />
    <Sequence durationInFrames={f(END_AT)}>
      <WordCaption captions={tight.words} />
    </Sequence>
    <Sequence from={f(END_AT)}>
      <EndCard />
    </Sequence>
  </AbsoluteFill>
);
