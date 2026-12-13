import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type AdProps = {
  headline: string;
  subhead: string;
  cta: string;
  brandColor: string;
  accentColor: string;
};

export const adSchemaDefaults: AdProps = {
  headline: 'Edit videos at the speed of thought',
  subhead: 'Describe the cut. Get the ad.',
  cta: 'Try it free',
  brandColor: '#1f1b2e',
  accentColor: '#d97757',
};

const Headline: React.FC<{text: string; color: string}> = ({text, color}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  return (
    <h1
      style={{
        fontFamily: 'Inter, Helvetica, Arial, sans-serif',
        fontSize: 96,
        fontWeight: 800,
        lineHeight: 1.05,
        color,
        textAlign: 'center',
        margin: 0,
        padding: '0 80px',
      }}
    >
      {words.map((w, i) => {
        const s = spring({frame: frame - i * 4, fps, config: {damping: 200}});
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              marginRight: 24,
              opacity: s,
              transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </h1>
  );
};

const Subhead: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 15], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <p
      style={{
        fontFamily: 'Inter, Helvetica, Arial, sans-serif',
        fontSize: 48,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 32,
        textAlign: 'center',
        opacity,
      }}
    >
      {text}
    </p>
  );
};

const Cta: React.FC<{text: string; color: string}> = ({text, color}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 12}});
  return (
    <div
      style={{
        marginTop: 64,
        padding: '28px 64px',
        borderRadius: 999,
        background: color,
        color: 'white',
        fontFamily: 'Inter, Helvetica, Arial, sans-serif',
        fontSize: 52,
        fontWeight: 700,
        transform: `scale(${pop})`,
      }}
    >
      {text}
    </div>
  );
};

export const Ad: React.FC<AdProps> = ({headline, subhead, cta, brandColor, accentColor}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const fadeOut = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
  });
  const bgShift = interpolate(frame, [0, durationInFrames], [0, 30]);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${135 + bgShift}deg, ${brandColor} 0%, #3a2f5c 100%)`,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        opacity: fadeOut,
      }}
    >
      <Headline text={headline} color="white" />
      <Sequence from={30} layout="none">
        <Subhead text={subhead} />
      </Sequence>
      <Sequence from={75} layout="none">
        <Cta text={cta} color={accentColor} />
      </Sequence>
    </AbsoluteFill>
  );
};
