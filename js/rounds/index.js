import * as choice from './choice.js';

// Round type -> renderer. Each renderer: render(el, challenge, onLocked(answer)).
export const ROUNDS = {
  choice: choice.render,
  myth: choice.render,
  hottake: choice.render,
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
