import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Inter stands in for Segoe UI Variable; Source Serif 4 for Charter (claims/quotes).
// Font files are bundled in public/fonts (SIL OFL) so renders don't need the network.
for (const w of [500, 600, 700, 800, 900]) {
  loadFont({family: 'Inter', url: staticFile(`fonts/inter-latin-${w}-normal.woff2`), weight: String(w)});
}
for (const w of [600, 700]) {
  loadFont({family: 'Source Serif 4', url: staticFile(`fonts/source-serif-4-latin-${w}-normal.woff2`), weight: String(w)});
}

export const fonts = {
  sans: `Inter, "Segoe UI", system-ui, Arial, sans-serif`,
  serif: `"Source Serif 4", Charter, Georgia, serif`,
};

// Colors taken from simplyarticulate.com.
export const colors = {
  bg: '#0d1118',
  surface: '#171b24',
  surface2: '#202530',
  text: '#f5f7fc',
  muted: '#c2c5cb',
  blue: '#2f62ea',
  blueHover: '#4a7bff',
  blueText: '#8fb6ff',
  cyan: '#5ad1ff',
  think: '#7cc0ff',
  speak: '#5ad1ff', // no yellow in videos (user rule); was #f2d74e
  reward: '#4fc3a1',
  danger: '#ff8199',
  dangerFill: '#c8314f',
};

export const WORDMARK = 'SimplyArticulate';
export const URL = 'simplyarticulate.com';
