// Emoji clues reveal one at a time; naming it sooner delivers more presents.
import { h } from './ui.js';

export function render(el, c, onLocked, saved) {
  let revealed = 1;
  let locked = false;
  const tiles = c.emojis.map((e, i) => h('div', { class: `etile${i < revealed ? ' shown' : ''}` }, i < revealed ? e : '🎁'));
  const answer = h('div', { class: 'eanswer', hidden: true }, c.answer);

  const next = h('button', { class: 'btn', onclick: () => {
    if (locked || revealed >= c.emojis.length) return;
    tiles[revealed].textContent = c.emojis[revealed];
    tiles[revealed].classList.add('shown');
    revealed++;
    next.disabled = revealed >= c.emojis.length;
  } }, '✨ REVEAL NEXT');

  const finish = (solved) => {
    if (locked) return;
    locked = true;
    [next, got, giveUp].forEach((b) => { b.disabled = true; });
    tiles.forEach((t, i) => { t.textContent = c.emojis[i]; t.classList.add('shown'); });
    answer.hidden = false;
    answer.classList.add(solved ? 'p2' : 'p0');
    onLocked({ solved, revealed });
  };
  const got = h('button', { class: 'btn btn-start', onclick: () => finish(true) }, 'THEY GOT IT! 🎉');
  const giveUp = h('button', { class: 'btn btn-reset', onclick: () => finish(false) }, 'SHOW ANSWER');

  el.append(h('div', { class: 'etiles' }, tiles), answer, h('div', { class: 'round-actions' }, next, got, giveUp));
  if (saved) {
    revealed = saved.revealed;
    finish(saved.solved);
  }
}
