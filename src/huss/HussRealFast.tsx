import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {EndCard, HUSS_FPS, WordCaption} from './HussVideo';
import hussVoCaptions from './hussVoCaptions.json';

/**
 * Fast cut of the realistic huss video: voiceover sped up 1.2x (pitch kept), quick 1-1.5s jump cuts,
 * punch-in zooms on every HUSS and "like", and a fast original ElevenLabs Music track.
 * withMusic=false gives a voice-only export, for adding a trending sound inside TikTok/Instagram.
 */
export type HussRealFastProps = {withMusic: boolean};

const SPEED = 1.2;
const END_AT = 19.1;
export const HUSS_FAST_DURATION = Math.round(21.5 * HUSS_FPS);

type Cut = {at: number; clip: string; from?: number; zoom?: number; punch?: boolean; originY?: string};
const C = {
  town: 'huss3d/1-town.mp4',
  huss: 'huss3d/2b-huss.mp4',
  meeting: 'huss3d/3-meeting.mp4',
  alone: 'huss3d/4-alone.mp4',
  me: 'huss3d/5b-exceptme.mp4',
  room: 'huss3d/6-practice.mp4',
};

// Each cut runs until the next one starts.
const CUTS: Cut[] = [
  {at: 0, clip: C.town, from: 0},
  {at: 1.35, clip: C.town, from: 2.6, zoom: 1.35, originY: '45%'},
  {at: 2.7, clip: C.alone, from: 0.8, zoom: 1.15},
  {at: 4.17, clip: C.huss, from: 1.0, punch: true},
  {at: 4.6, clip: C.huss, from: 2.1, punch: true, zoom: 1.3, originY: '30%'},
  {at: 5.13, clip: C.huss, from: 2.6, punch: true, zoom: 1.12},
  {at: 5.87, clip: C.meeting, from: 0},
  {at: 7.2, clip: C.meeting, from: 2.2, zoom: 1.45, originY: '30%'},
  {at: 8.33, clip: C.meeting, from: 4.0, punch: true, zoom: 1.2},
  {at: 8.73, clip: C.meeting, from: 4.4, punch: true, zoom: 1.5, originY: '30%'},
  {at: 9.07, clip: C.meeting, from: 4.8, punch: true, zoom: 1.25},
  {at: 9.75, clip: C.alone, from: 0},
  {at: 11.1, clip: C.town, from: 4.0, zoom: 1.3, originY: '55%'},
  {at: 12.33, clip: C.me, from: 1.2, zoom: 1.1},
  {at: 13.2, clip: C.room, from: 0},
  {at: 14.6, clip: C.room, from: 2.2, zoom: 1.35, originY: '35%'},
  {at: 15.9, clip: C.room, from: 4.0, zoom: 1.1},
  {at: 17.4, clip: C.huss, from: 1.2, punch: true, zoom: 1.2},
  {at: 17.93, clip: C.huss, from: 2.3, punch: true},
  {at: 18.47, clip: C.huss, from: 2.7, punch: true, zoom: 1.35, originY: '30%'},
];

const f = (s: number) => Math.round(s * HUSS_FPS);

const Shot: React.FC<{cut: Cut; len: number}> = ({cut, len}) => {
  const frame = useCurrentFrame();
  const base = cut.zoom ?? 1;
  // Punch cuts slam in and settle; others creep in slowly.
  const z = cut.punch
    ? base * interpolate(frame, [0, 5], [1.18, 1], {extrapolateRight: 'clamp'})
    : base * interpolate(frame, [0, len], [1, 1.05]);
  const shake = cut.punch && frame < 6 ? Math.sin(frame * 3.1) * (6 - frame) * 2.5 : 0;
  return (
    <AbsoluteFill style={{transform: `scale(${z}) translate(${shake}px, ${shake / 2}px)`, transformOrigin: `50% ${cut.originY ?? '50%'}`}}>
      <OffthreadVideo src={staticFile(cut.clip)} muted startFrom={f(cut.from ?? 0)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
};

// White flash on every hard cut keeps the energy up.
const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{background: '#fff', opacity: interpolate(frame, [0, 3], [0.35, 0], {extrapolateRight: 'clamp'})}} />;
};

const captions = (hussVoCaptions as {text: string; startMs: number; endMs: number}[]).map((c) => ({
  ...c,
  startMs: c.startMs / SPEED,
  endMs: c.endMs / SPEED,
}));

export const HussRealFast: React.FC<HussRealFastProps> = ({withMusic}) => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {withMusic ? <Audio src={staticFile('audio/huss-fast-beat.mp3')} volume={0.28} /> : null}
      <Audio src={staticFile('audio/huss-vo-fast.mp3')} />
      {CUTS.map((c, i) => {
        const end = i + 1 < CUTS.length ? CUTS[i + 1].at : END_AT;
        const len = f(end) - f(c.at);
        return (
          <Sequence key={i} from={f(c.at)} durationInFrames={len}>
            <Shot cut={c} len={len} />
            {c.punch ? <Flash /> : null}
          </Sequence>
        );
      })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)'}} />
      <Sequence durationInFrames={f(END_AT)}>
        <WordCaption captions={captions} />
      </Sequence>
      <Sequence from={f(END_AT)}>
        <EndCard />
      </Sequence>
    </AbsoluteFill>
  );
};
