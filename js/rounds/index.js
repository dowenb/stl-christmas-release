import * as choice from './choice.js';
import * as emoji from './emoji.js';
import * as boundaries from './boundaries.js';
import * as match from './match.js';
import * as bug from './bug.js';

// Round type -> renderer. Each renderer: render(el, challenge, onLocked(answer), savedAnswer?).
// With a saved answer the round opens already locked in and revealed.
export const ROUNDS = {
  choice: choice.render,
  myth: choice.render,
  hottake: choice.render,
  emoji: emoji.render,
  boundaries: boundaries.render,
  match: match.render,
  bug: bug.render,
};

export const TYPE_LABELS = {
  choice: 'MULTIPLE CHOICE',
  emoji: 'EMOJI SLEIGH RIDE',
  boundaries: 'BOUNDARY HUNT',
  match: 'MATCH-UP',
  bug: 'SPOT THE BUG',
  myth: 'MYTH OR FACT',
  hottake: 'HOT TAKE',
};
