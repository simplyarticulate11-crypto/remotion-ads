import React from 'react';

/**
 * Original blocky character ("Blox") drawn in SVG. Flat-shaded boxes, no third-party assets.
 * t = seconds since the pose started.
 */
export type BloxPose = 'idle' | 'dribble' | 'huss' | 'talk';

const SKIN = '#e0a982';
const SKIN_SIDE = '#b9845f';
const HOODIE = '#2f62ea';
const HOODIE_SIDE = '#2149b8';
const PANTS = '#202530';
const SHOE = '#f5f7fc';

const Box: React.FC<{x: number; y: number; w: number; h: number; fill: string; side: string; d?: number}> = ({
  x,
  y,
  w,
  h,
  fill,
  side,
  d = 14,
}) => (
  <g>
    <polygon points={`${x + w},${y} ${x + w + d},${y - d} ${x + w + d},${y + h - d} ${x + w},${y + h}`} fill={side} />
    <polygon points={`${x},${y} ${x + d},${y - d} ${x + w + d},${y - d} ${x + w},${y}`} fill={side} opacity={0.7} />
    <rect x={x} y={y} width={w} height={h} fill={fill} rx={6} />
  </g>
);

const Ball: React.FC<{cx: number; cy: number; r?: number; spin: number}> = ({cx, cy, r = 34, spin}) => (
  <g transform={`rotate(${spin} ${cx} ${cy})`}>
    <circle cx={cx} cy={cy} r={r} fill="#ef7d2d" stroke="#7a3410" strokeWidth={4} />
    <path d={`M${cx - r},${cy} L${cx + r},${cy} M${cx},${cy - r} L${cx},${cy + r}`} stroke="#7a3410" strokeWidth={4} />
    <path d={`M${cx - r * 0.7},${cy - r * 0.7} Q${cx},${cy} ${cx - r * 0.7},${cy + r * 0.7}`} stroke="#7a3410" strokeWidth={4} fill="none" />
  </g>
);

export const Blox: React.FC<{pose: BloxPose; t: number; scale?: number}> = ({pose, t, scale = 1}) => {
  // Shared rhythm values.
  const hussBeat = 0.6; // seconds per "HUSS!"
  const hb = (t % hussBeat) / hussBeat; // 0..1 within a huss
  const pump = pose === 'huss' ? Math.sin(Math.min(1, hb * 2.2) * Math.PI) : 0; // quick punch then rest
  const bob = pose === 'idle' || pose === 'talk' ? Math.sin(t * 3) * 4 : pose === 'dribble' ? Math.abs(Math.sin(t * Math.PI * 2)) * 6 : 0;
  const squash = 1 - pump * 0.06;

  // Arms: angles in degrees (0 = hanging down).
  let leftArm = 6;
  let rightArm = -6;
  if (pose === 'dribble') {
    rightArm = -30 + Math.abs(Math.cos(t * Math.PI * 2)) * 25;
    leftArm = 10;
  }
  if (pose === 'huss') {
    leftArm = 20 + pump * 140;
    rightArm = -20 - pump * 140;
  }
  if (pose === 'talk') {
    rightArm = -15 - Math.max(0, Math.sin(t * 4)) * 40;
  }

  // Mouth.
  const mouthOpen =
    pose === 'huss' ? 6 + pump * 26 : pose === 'talk' ? 4 + Math.abs(Math.sin(t * 16)) * 14 : 4;

  // Ball for dribble.
  const ballPhase = Math.abs(Math.sin(t * Math.PI * 2)); // 1 at hand, 0 at floor
  const ballCy = 620 - ballPhase * 150;

  return (
    <svg width={420 * scale} height={700 * scale} viewBox="0 0 420 700" style={{overflow: 'visible'}}>
      {/* shadow */}
      <ellipse cx={200} cy={668} rx={120} ry={18} fill="rgba(0,0,0,0.35)" />
      <g transform={`translate(0 ${-bob}) translate(200 660) scale(${1 + pump * 0.04} ${squash}) translate(-200 -660)`}>
        {/* legs */}
        <Box x={135} y={470} w={60} h={180} fill={PANTS} side="#151922" />
        <Box x={205} y={470} w={60} h={180} fill={PANTS} side="#151922" />
        <rect x={130} y={640} width={70} height={22} rx={8} fill={SHOE} />
        <rect x={200} y={640} width={70} height={22} rx={8} fill={SHOE} />
        {/* left arm (viewer's left) */}
        <g transform={`rotate(${leftArm} 115 300)`}>
          <Box x={80} y={290} w={52} h={170} fill={HOODIE} side={HOODIE_SIDE} d={10} />
          <rect x={84} y={450} width={44} height={40} rx={8} fill={SKIN} />
        </g>
        {/* torso */}
        <Box x={130} y={280} w={150} h={200} fill={HOODIE} side={HOODIE_SIDE} />
        <rect x={175} y={300} width={60} height={14} rx={7} fill="#8fb6ff" opacity={0.5} />
        {/* right arm */}
        <g transform={`rotate(${rightArm} 295 300)`}>
          <Box x={282} y={290} w={52} h={170} fill={HOODIE} side={HOODIE_SIDE} d={10} />
          <rect x={286} y={450} width={44} height={40} rx={8} fill={SKIN} />
        </g>
        {/* head */}
        <Box x={135} y={110} w={150} h={150} fill={SKIN} side={SKIN_SIDE} d={18} />
        <rect x={180} y={258} width={60} height={26} fill={SKIN_SIDE} />
        {/* face */}
        <rect x={172} y={160} width={16} height={pose === 'huss' ? 10 : 22} rx={6} fill="#1a1a1a" />
        <rect x={232} y={160} width={16} height={pose === 'huss' ? 10 : 22} rx={6} fill="#1a1a1a" />
        {pose === 'huss' ? (
          <>
            <path d="M166 150 L192 158" stroke="#1a1a1a" strokeWidth={6} strokeLinecap="round" />
            <path d="M254 150 L228 158" stroke="#1a1a1a" strokeWidth={6} strokeLinecap="round" />
          </>
        ) : null}
        <rect x={190} y={210} width={40} height={mouthOpen} rx={Math.min(10, mouthOpen / 2)} fill="#3a1414" />
      </g>
      {/* breath puffs on huss */}
      {pose === 'huss' && hb < 0.5 ? (
        <g opacity={1 - hb * 2}>
          <circle cx={300 + hb * 160} cy={180 - bob} r={14 + hb * 30} fill="#ffffff" opacity={0.5} />
          <circle cx={330 + hb * 220} cy={160 - bob} r={10 + hb * 20} fill="#ffffff" opacity={0.35} />
        </g>
      ) : null}
      {pose === 'dribble' ? <Ball cx={330} cy={ballCy} spin={t * 360} /> : null}
      {pose === 'huss' || pose === 'idle' ? <Ball cx={60} cy={640} r={30} spin={0} /> : null}
    </svg>
  );
};
