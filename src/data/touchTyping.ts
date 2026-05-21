// Standard 10-finger touch typing layout (US QWERTY).
//
// Naming:
//   L  = left hand          R  = right hand
//   P  = pinky              T  = thumb
//   R  = ring               I  = index
//   M  = middle

export type Finger =
  | 'Lp'
  | 'Lr'
  | 'Lm'
  | 'Li'
  | 'T'
  | 'Ri'
  | 'Rm'
  | 'Rr'
  | 'Rp';

export const FINGER_LABEL: Record<Finger, string> = {
  Lp: 'Left pinky',
  Lr: 'Left ring',
  Lm: 'Left middle',
  Li: 'Left index',
  T: 'Thumb (space)',
  Ri: 'Right index',
  Rm: 'Right middle',
  Rr: 'Right ring',
  Rp: 'Right pinky',
};

export const FINGER_COLOR: Record<Finger, string> = {
  Lp: '#ef4444', // red
  Lr: '#f97316', // orange
  Lm: '#eab308', // yellow
  Li: '#22c55e', // green
  T: '#94a3b8',  // slate
  Ri: '#14b8a6', // teal
  Rm: '#3b82f6', // blue
  Rr: '#8b5cf6', // violet
  Rp: '#ec4899', // pink
};

/** Which finger presses each key on an unshifted US QWERTY layout. */
const FINGER_OF_KEY: Record<string, Finger> = {
  // Number row
  '`': 'Lp', '1': 'Lp',
  '2': 'Lr',
  '3': 'Lm',
  '4': 'Li', '5': 'Li',
  '6': 'Ri', '7': 'Ri',
  '8': 'Rm',
  '9': 'Rr',
  '0': 'Rp', '-': 'Rp', '=': 'Rp',
  // Top alpha row
  q: 'Lp',
  w: 'Lr',
  e: 'Lm',
  r: 'Li', t: 'Li',
  y: 'Ri', u: 'Ri',
  i: 'Rm',
  o: 'Rr',
  p: 'Rp', '[': 'Rp', ']': 'Rp', '\\': 'Rp',
  // Home row
  a: 'Lp',
  s: 'Lr',
  d: 'Lm',
  f: 'Li', g: 'Li',
  h: 'Ri', j: 'Ri',
  k: 'Rm',
  l: 'Rr',
  ';': 'Rp', "'": 'Rp',
  // Bottom alpha row
  z: 'Lp',
  x: 'Lr',
  c: 'Lm',
  v: 'Li', b: 'Li',
  n: 'Ri', m: 'Ri',
  ',': 'Rm',
  '.': 'Rr',
  '/': 'Rp',
  // Space
  ' ': 'T',
};

/** Map shifted character → unshifted base character. */
const SHIFT_BASE: Record<string, string> = {
  '~': '`',
  '!': '1', '@': '2', '#': '3', '$': '4', '%': '5',
  '^': '6', '&': '7', '*': '8', '(': '9', ')': '0',
  _: '-', '+': '=',
  '{': '[', '}': ']', '|': '\\',
  ':': ';', '"': "'",
  '<': ',', '>': '.', '?': '/',
};

export interface KeyTarget {
  /** Primary key to press, e.g. "f", "[", "Enter". */
  key: string;
  /** Finger that presses the primary key. */
  finger: Finger;
  /** If a Shift is needed, which shift key (the opposite hand). */
  shift: 'LShift' | 'RShift' | null;
}

/**
 * Translate a snippet character into the physical key(s) + finger(s) the user
 * should press. Returns null for characters we don't have a mapping for.
 */
export function targetForChar(ch: string): KeyTarget | null {
  if (ch === '\n') {
    return { key: 'Enter', finger: 'Rp', shift: null };
  }
  if (ch === '\t') {
    return { key: 'Tab', finger: 'Lp', shift: null };
  }
  if (ch === ' ') {
    return { key: 'Space', finger: 'T', shift: null };
  }

  // Uppercase letter — use lowercase base, opposite-hand Shift.
  if (ch >= 'A' && ch <= 'Z') {
    const base = ch.toLowerCase();
    const finger = FINGER_OF_KEY[base];
    if (!finger) return null;
    return { key: base, finger, shift: oppositeShift(finger) };
  }

  // Shifted punctuation.
  const shifted = SHIFT_BASE[ch];
  if (shifted) {
    const finger = FINGER_OF_KEY[shifted];
    if (!finger) return null;
    return { key: shifted, finger, shift: oppositeShift(finger) };
  }

  const finger = FINGER_OF_KEY[ch];
  if (!finger) return null;
  return { key: ch, finger, shift: null };
}

function oppositeShift(finger: Finger): 'LShift' | 'RShift' {
  if (finger === 'T') return 'LShift';
  return finger.startsWith('L') ? 'RShift' : 'LShift';
}

/** Touch-typing rules surfaced in the help modal. */
export const TOUCH_TYPING_RULES = [
  {
    title: 'Home row',
    body: 'Rest the fingers of your left hand on A S D F and your right hand on J K L ;. Your two index fingers feel the small bumps on F and J — those are home base. Every other key is reached by moving one finger from home and returning.',
  },
  {
    title: 'One finger per column',
    body: 'Each finger owns its own slice of the keyboard. Train the muscle memory so the right finger always reaches for its assigned keys — never use the same finger for two adjacent columns.',
  },
  {
    title: 'Opposite-hand Shift',
    body: 'For a capital or shifted symbol, press the Shift on the opposite side from the key. Typing a capital "A" (left pinky) → use the right Shift. Typing "?" or ":" → use the left Shift.',
  },
  {
    title: 'Thumbs only touch Space',
    body: 'Both thumbs hover over the space bar. Either thumb works; most typists use the thumb of the more dominant hand.',
  },
  {
    title: 'Eyes on the screen',
    body: 'Looking at the keyboard kills your speed and accuracy. Look at the snippet, trust your fingers, and let mistakes correct themselves over time. The on-screen keyboard below tells you which finger to use without breaking your gaze.',
  },
  {
    title: 'Relax and reset',
    body: 'Keep wrists straight and fingers curled. After every keystroke that left home row, return the finger to its rest position before the next reach.',
  },
];
