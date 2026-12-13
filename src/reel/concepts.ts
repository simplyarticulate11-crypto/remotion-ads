import type {Brand, ReelProps} from './Reel';
import {URL, WORDMARK, colors, fonts} from '../brand/brand';

export const brand: Brand = {
  name: WORDMARK,
  handle: URL,
  bg: colors.bg,
  bg2: '#16213f',
  fg: colors.text,
  accent: colors.blue,
  accentText: colors.blueText,
  onAccent: '#ffffff',
  danger: colors.danger,
  fontFamily: fonts.sans,
  serifFamily: fonts.serif,
  logo: 'logo.png',
};

// Copy follows the strategy doc (strategy/simplyarticulate-video-strategy.md).
// *word* = blue highlight, ~word~ = flagged filler word.
// Scripted examples carry a "Demo take" tag: no invented users or scores.
export const concepts: Record<string, ReelProps> = {
  // Concept 2: Um Counter.
  UmCounter: {
    brand,
    hook: 'I said *"um"* 9 times in 30 seconds.',
    hookSeconds: 2.2,
    tag: 'Demo take',
    fillerCounter: true,
    beats: [
      {text: '"~So,~ ~um,~ I think homework should go."', seconds: 2.4, quote: true},
      {text: '"Kids ~like~ already sit through, ~uh,~ seven hours of…"', seconds: 2.6, quote: true},
      {text: 'Pro flags filler words *the moment* you say them.', seconds: 2.4},
    ],
    cta: 'Count yours free',
    ctaSub: 'Free to start. Link in bio.',
    endSeconds: 2.6,
  },
  // Concept 3: Take 1 vs Take 2.
  BeforeAfter: {
    brand,
    hook: 'Same topic. *One fix.* Two minutes apart.',
    hookSeconds: 2.2,
    tag: 'Demo take',
    beats: [
      {label: 'TAKE 1', text: '"So there are a lot of factors, and, it depends, but maybe we should…"', seconds: 2.6, quote: true},
      {label: 'ONE THING TO FIX', text: 'Your recommendation comes after a long setup. *Open with it.*', seconds: 2.8},
      {label: 'TAKE 2', text: '"My recommendation: *start Monday.* Here\'s why."', seconds: 2.4, quote: true},
      {text: 'Speak for a minute. *Fix one thing.* Go again.', seconds: 2.2},
    ],
    cta: 'Start my first minute',
    ctaSub: 'Free to start. Link in bio.',
    endSeconds: 2.6,
  },
  // Concept 4: The 3-Second Rule (answer first).
  ThreeSecondRule: {
    brand,
    hook: "If they don't know your point in *3 seconds,* you lost them.",
    hookSeconds: 2.6,
    beats: [
      {label: 'STEP 1', text: '*Answer* first.', seconds: 1.6},
      {label: 'STEP 2', text: 'Give *one* example.', seconds: 1.6},
      {label: 'STEP 3', text: 'Finish with the *takeaway.*', seconds: 1.8},
      {label: 'TRY IT', text: '"Writing tomorrow\'s first task before bed helps me *start faster.*"', seconds: 2.8, quote: true},
    ],
    cta: 'Practice it in 60 seconds',
    ctaSub: 'Free, no account needed. Link in bio.',
    endSeconds: 2.6,
  },
};

// Concept 10 adapted: Pro trial push (campaign goal is paid subscribers).
concepts.ProTrial = {
  brand,
  hook: 'You did the hard part: *you spoke.*',
  hookSeconds: 2.2,
  beats: [
    {label: 'PRO', text: 'Scores *every* take.', seconds: 1.8},
    {label: 'PRO', text: 'Names the *one thing* to fix next.', seconds: 2},
    {label: 'PRO', text: 'Flags ~um~ *while* you speak.', seconds: 2},
    {label: 'PRO', text: 'Builds a weekly plan from *your* takes.', seconds: 2.2},
  ],
  cta: 'Start 3-day free trial',
  ctaSub: 'Then $6.99/mo. Cancel anytime. Link in bio.',
  endSeconds: 2.8,
};

// Audience tests: same video, different hook. Let results decide.
export const audienceHooks: Record<string, Record<string, string>> = {
  JobSeekers: {
    UmCounter: 'Interviewers count your *"ums."* You don\'t.',
    BeforeAfter: 'Same interview answer. *One fix.*',
    ThreeSecondRule: "Interviewers know in *3 seconds* if you're rambling.",
    ProTrial: 'Interview next week? *Practice out loud.*',
  },
  Students: {
    UmCounter: 'How many *"ums"* in your last presentation?',
    BeforeAfter: 'Same class presentation. *One fix.*',
    ThreeSecondRule: 'Your teacher knows in *3 seconds* if you prepared.',
    ProTrial: 'Presentation tomorrow? *Practice tonight.*',
  },
  NonNative: {
    UmCounter: '*"Um"* isn\'t your accent. It\'s a habit.',
    BeforeAfter: 'Same English. *One fix.* Way clearer.',
    ThreeSecondRule: "Clear English isn't vocabulary. It's the *first 3 seconds.*",
    ProTrial: 'Sound clear in English, *one minute a day.*',
  },
};

export const allReels: Record<string, ReelProps> = {...concepts};
for (const [aud, hooks] of Object.entries(audienceHooks)) {
  for (const [id, hook] of Object.entries(hooks)) {
    allReels[`${id}-${aud}`] = {...concepts[id], hook};
  }
}
