import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {EndCard, HUSS_FPS, WordCaption, hussDefaults} from './HussVideo';

/**
 * Realistic version of HussHussHuss: AI-generated photoreal clips (Veo 3.1 Lite via ElevenLabs),
 * cut to the same voiceover, captions and end card. Clips live in public/huss3d/.
 */
type Shot = {from: number; to: number; clip: string; startAt?: number; punch?: boolean};

const SHOTS: Shot[] = [
  {from: 0, to: 5.0, clip: 'huss3d/1-town.mp4'},
  {from: 5.0, to: 7.05, clip: 'huss3d/2-huss.mp4', punch: true},
  {from: 7.05, to: 11.7, clip: 'huss3d/3-meeting.mp4'},
  {from: 11.7, to: 14.85, clip: 'huss3d/4-alone.mp4'},
  {from: 14.85, to: 15.85, clip: 'huss3d/5-exceptme.mp4', startAt: 2.4},
  {from: 15.85, to: 21.0, clip: 'huss3d/6-practice.mp4'},
  {from: 21.0, to: 23.0, clip: 'huss3d/2-huss.mp4', startAt: 1.2, punch: true},
];

const sec = (s: number) => Math.round(s * HUSS_FPS);

const Clip: React.FC<{shot: Shot}> = ({shot}) => {
  const frame = useCurrentFrame();
  // Hit zoom on each HUSS (every ~0.55s), gentle push-in elsewhere.
  const beat = (frame % 17) / 17;
  const scale = shot.punch ? 1.12 + 0.06 * Math.max(0, 1 - beat * 3) : interpolate(frame, [0, sec(shot.to - shot.from)], [1.0, 1.06]);
  const shake = shot.punch && beat < 0.2 ? Math.sin(frame * 3) * 8 : 0;
  return (
    <AbsoluteFill style={{transform: `scale(${scale}) translateX(${shake}px)`}}>
      <OffthreadVideo
        src={staticFile(shot.clip)}
        muted
        startFrom={sec(shot.startAt ?? 0)}
        style={{width: '100%', height: '100%', objectFit: 'cover'}}
      />
    </AbsoluteFill>
  );
};

export const HussReal: React.FC = () => {
  const p = hussDefaults;
  const endAt = p.lines[p.lines.length - 1].at;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {p.musicSrc ? <Audio src={staticFile(p.musicSrc)} volume={p.musicVolume} /> : null}
      {p.voiceoverSrc ? <Audio src={staticFile(p.voiceoverSrc)} /> : null}
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={sec(s.from)} durationInFrames={sec(s.to - s.from)}>
          <Clip shot={s} />
        </Sequence>
      ))}
      {/* soft vignette so captions pop */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)'}} />
      <Sequence durationInFrames={sec(endAt)}>
        <WordCaption captions={p.captions!} />
      </Sequence>
      <Sequence from={sec(endAt)}>
        <EndCard />
      </Sequence>
    </AbsoluteFill>
  );
};
