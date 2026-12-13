import React from 'react';
import {random} from 'remotion';

/** Night town backdrop: sky, moon, stars, hills, houses, party house, street. Flat, original art. */

const W = 1080;
const H = 1920;

const House: React.FC<{x: number; y: number; w: number; h: number; color: string; roof: string; lit: boolean[]}> = ({
  x,
  y,
  w,
  h,
  color,
  roof,
  lit,
}) => (
  <g>
    <polygon points={`${x - 20},${y} ${x + w / 2},${y - h * 0.45} ${x + w + 20},${y}`} fill={roof} />
    <rect x={x} y={y} width={w} height={h} fill={color} />
    {lit.map((on, i) => (
      <rect
        key={i}
        x={x + 24 + (i % 2) * (w / 2 - 6)}
        y={y + 30 + Math.floor(i / 2) * 90}
        width={w / 2 - 54}
        height={60}
        fill={on ? '#f2d74e' : '#1b2233'}
        opacity={on ? 0.9 : 1}
      />
    ))}
  </g>
);

export const PartyHouse: React.FC<{x: number; y: number; frame: number}> = ({x, y, frame}) => {
  const colors = ['#ff8199', '#5ad1ff', '#f2d74e', '#4fc3a1', '#8fb6ff'];
  const w = 460;
  const h = 300;
  return (
    <g>
      <polygon points={`${x - 30},${y} ${x + w / 2},${y - 170} ${x + w + 30},${y}`} fill="#3b2a4d" />
      <rect x={x} y={y} width={w} height={h} fill="#4a3860" />
      {/* big party window */}
      <rect x={x + 40} y={y + 40} width={w - 80} height={180} fill={colors[Math.floor(frame / 6) % colors.length]} opacity={0.85} />
      {/* bouncing party guests (tiny blocks) */}
      {new Array(6).fill(0).map((_, i) => {
        const bx = x + 70 + i * 58;
        const by = y + 150 - Math.abs(Math.sin(frame / 4 + i)) * 26;
        return (
          <g key={i}>
            <rect x={bx} y={by} width={34} height={34} fill="#f6c453" />
            <rect x={bx - 4} y={by + 34} width={42} height={40} fill={colors[(i + 2) % colors.length]} />
          </g>
        );
      })}
      {/* string lights */}
      {new Array(12).fill(0).map((_, i) => (
        <circle
          key={i}
          cx={x - 10 + i * 42}
          cy={y - 6 + Math.sin(i / 1.8) * 6}
          r={9}
          fill={colors[(i + Math.floor(frame / 8)) % colors.length]}
        />
      ))}
      <rect x={x + w / 2 - 40} y={y + h - 80} width={80} height={80} fill="#2a1f38" />
    </g>
  );
};

export const Town: React.FC<{frame: number; party?: boolean}> = ({frame, party = true}) => {
  const stars = new Array(60).fill(0).map((_, i) => ({
    x: random(`sx${i}`) * W,
    y: random(`sy${i}`) * 700,
    r: 1.5 + random(`sr${i}`) * 2.5,
    tw: random(`st${i}`),
  }));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070b1c" />
          <stop offset="0.6" stopColor="#16213f" />
          <stop offset="1" stopColor="#24305a" />
        </linearGradient>
        <radialGradient id="lamp" cx="0.5" cy="0" r="0.8">
          <stop offset="0" stopColor="#f2d74e" stopOpacity="0.45" />
          <stop offset="1" stopColor="#f2d74e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(frame / 20 + s.tw * 6))} />
      ))}
      <circle cx={760} cy={260} r={70} fill="#f5f7fc" />
      <circle cx={760} cy={260} r={120} fill="#f5f7fc" opacity={0.08} />
      {/* hills */}
      <ellipse cx={200} cy={980} rx={520} ry={200} fill="#18233d" />
      <ellipse cx={900} cy={1000} rx={520} ry={220} fill="#141d33" />
      {/* houses row */}
      <House x={20} y={830} w={260} h={300} color="#2a3550" roof="#1e2740" lit={[true, false, false, true]} />
      {party ? (
        <PartyHouse x={330} y={830} frame={frame} />
      ) : (
        <House x={330} y={830} w={460} h={300} color="#2a3550" roof="#1e2740" lit={[false, false, false, false]} />
      )}
      <House x={830} y={850} w={240} h={280} color="#2f3a57" roof="#222c47" lit={[false, true, true, false]} />
      {/* sidewalk + grass + street */}
      <rect x={0} y={1130} width={W} height={60} fill="#3b4256" />
      <rect x={0} y={1190} width={W} height={300} fill="#1c2230" />
      {new Array(8).fill(0).map((_, i) => (
        <rect key={i} x={i * 160 - ((frame * 2) % 160) + 20} y={1330} width={90} height={14} fill="#f2d74e" opacity={0.8} />
      ))}
      <rect x={0} y={1490} width={W} height={70} fill="#3b4256" />
      <rect x={0} y={1560} width={W} height={360} fill="#1f3b2c" />
      {/* street lamp */}
      <rect x={905} y={1080} width={14} height={500} fill="#11151f" />
      <rect x={870} y={1070} width={84} height={22} rx={8} fill="#11151f" />
      <polygon points="880,1092 944,1092 1060,1560 760,1560" fill="url(#lamp)" />
    </svg>
  );
};

/** Night bedroom: desk, laptop with the SimplyArticulate 1:00 timer. */
export const Room: React.FC<{frame: number; fps: number; timerStart: number}> = ({frame, fps, timerStart}) => {
  const secs = Math.max(0, 60 - Math.floor(Math.max(0, frame - timerStart) / fps));
  const label = secs === 60 ? '1:00' : `0:${String(secs).padStart(2, '0')}`;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <rect width={W} height={H} fill="#141a2b" />
      <rect x={0} y={1300} width={W} height={620} fill="#0f1320" />
      {/* window with moon */}
      <rect x={640} y={300} width={340} height={420} fill="#0b1230" stroke="#2a3550" strokeWidth={18} />
      <circle cx={850} cy={420} r={50} fill="#f5f7fc" />
      <line x1={810} y1={300} x2={810} y2={720} stroke="#2a3550" strokeWidth={12} />
      {/* poster */}
      <rect x={80} y={330} width={300} height={300} fill="#2f62ea" opacity={0.6} />
      <text x={230} y={520} textAnchor="middle" fontSize={120} fontWeight={900} fill="#f5f7fc" fontFamily="Inter">1:00</text>
      {/* desk */}
      <rect x={60} y={1180} width={960} height={40} fill="#3a2f2a" />
      <rect x={100} y={1220} width={30} height={300} fill="#2a221e" />
      <rect x={950} y={1220} width={30} height={300} fill="#2a221e" />
      {/* laptop */}
      <polygon points="560,1180 980,1180 1010,1200 530,1200" fill="#c2c5cb" />
      <rect x={590} y={900} width={360} height={270} rx={14} fill="#0d1118" stroke="#c2c5cb" strokeWidth={10} />
      <circle cx={770} cy={1010} r={70} fill="none" stroke="#202530" strokeWidth={12} />
      <circle
        cx={770}
        cy={1010}
        r={70}
        fill="none"
        stroke="#f2d74e"
        strokeWidth={12}
        strokeDasharray={2 * Math.PI * 70}
        strokeDashoffset={2 * Math.PI * 70 * (1 - secs / 60)}
        transform="rotate(-90 770 1010)"
      />
      <text x={770} y={1026} textAnchor="middle" fontSize={44} fontWeight={800} fill="#f2d74e" fontFamily="Inter">
        {label}
      </text>
      <text x={770} y={1135} textAnchor="middle" fontSize={22} fontWeight={700} fill="#8fb6ff" fontFamily="Inter">
        SimplyArticulate
      </text>
    </svg>
  );
};
