import type {Brand, ReelProps} from './Reel';

// PLACEHOLDER brand: swap in the real colors, font, handle and logo.
export const brand: Brand = {
  name: 'simplyarticulate',
  handle: '@simplyarticulate',
  bg: '#0f0d1a',
  bg2: '#2a1f4d',
  fg: '#ffffff',
  accent: '#ffd23f',
  onAccent: '#0f0d1a',
  fontFamily: 'Inter, "Helvetica Neue", Arial, sans-serif',
};

// DRAFT copy. Assumes simplyarticulate helps people speak clearly and confidently.
export const concepts: Record<string, ReelProps> = {
  // 1. Pattern interrupt: call out the habit the viewer already knows they have.
  UmCounter: {
    brand,
    hook: 'You said *"um"* 14 times in that meeting.',
    hookSeconds: 2.2,
    beats: [
      {text: 'Nobody told you. But *everyone* noticed.', seconds: 2.2},
      {text: 'Filler words make smart people sound *unsure*.', seconds: 2.4},
      {text: 'Fix it in *5 minutes* a day.', seconds: 2},
    ],
    cta: 'Start free',
    ctaSub: 'Speak like you mean it.',
    endSeconds: 2.6,
  },
  // 2. Before/after transformation.
  BeforeAfter: {
    brand,
    hook: 'Same idea. *Two* ways to say it.',
    hookSeconds: 2,
    beats: [
      {text: '"So, like, I kind of think maybe we could…"', seconds: 2.4},
      {text: '"Here\'s my *recommendation*."', seconds: 2},
      {text: 'One gets the *promotion*.', seconds: 1.8},
    ],
    cta: 'Start free',
    ctaSub: 'Say less. Mean more.',
    endSeconds: 2.6,
  },
  // 3. Quick tip / value-first: earns saves and shares.
  ThreeSecondRule: {
    brand,
    hook: 'The *3-second* trick that makes you sound smarter',
    hookSeconds: 2.4,
    beats: [
      {text: 'Before you answer, *pause*.', seconds: 1.8},
      {text: 'Silence reads as *confidence*.', seconds: 2},
      {text: 'Rushing reads as *nerves*.', seconds: 1.8},
      {text: 'Want 30 more tricks like this?', seconds: 2},
    ],
    cta: 'Follow for more',
    ctaSub: 'Practice daily with simplyarticulate',
    endSeconds: 2.6,
  },
};
