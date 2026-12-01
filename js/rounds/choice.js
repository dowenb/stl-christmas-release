// Multiple choice, myth or fact, and hot-take verdicts: pick one option, lock it in.
import { h, lockButton, presentsBadge, worthClass, relock } from './ui.js';

export function render(el, c, onLocked, saved) {
  let picked = null;
  const buttons = c.options.map((o, i) => h('button', {
    class: 'option',
    onclick: () => {
      if (lock.dataset.locked) return;
      picked = i;
      buttons.forEach((b, j) => b.classList.toggle('selected', j === i));
      lock.disabled = false;
    },
  }, h('span', { class: 'olabel' }, String.fromCharCode(65 + i)), h('span', { class: 'otext' }, o.text)));

  const lock = lockButton(() => {
    buttons.forEach((b, i) => {
      b.disabled = true;
      b.classList.add('revealed', worthClass(c.options[i].presents));
      b.append(presentsBadge(c.options[i].presents));
    });
    onLocked({ optionIndex: picked });
  });

  el.append(h('div', { class: `options ${c.type}` }, buttons), h('div', { class: 'round-actions' }, lock));
  if (saved) {
    picked = saved.optionIndex;
    buttons[picked]?.classList.add('selected');
    relock(lock);
  }
}
