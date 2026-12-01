// Tap the boundary values. Picks are capped at the number of real edges.
import { h, lockButton, presentsBadge, worthClass, shuffle, relock } from './ui.js';

export function render(el, c, onLocked, saved) {
  const picks = c.edges.length;
  const selected = new Set();
  const counter = h('div', { class: 'picks-left' });
  const updateCounter = () => { counter.textContent = `${picks - selected.size} of ${picks} picks left`; };

  const chips = shuffle(c.values).map((v) => {
    const chip = h('button', { class: 'chip', onclick: () => {
      if (lock.dataset.locked) return;
      if (selected.has(v)) selected.delete(v);
      else if (selected.size < picks) selected.add(v);
      chip.classList.toggle('selected', selected.has(v));
      lock.disabled = selected.size === 0;
      updateCounter();
    } }, String(v));
    chip.dataset.value = v;
    return chip;
  });

  const lock = lockButton(() => {
    chips.forEach((chip) => {
      const worth = c.edges.includes(Number(chip.dataset.value)) ? 2 : 0;
      chip.disabled = true;
      chip.classList.add('revealed', worthClass(worth));
      if (worth) {
        chip.append(selected.has(Number(chip.dataset.value)) ? presentsBadge(1) : h('span', { class: 'pbadge' }, 'missed'));
      }
    });
    counter.textContent = 'Green values are the boundaries';
    onLocked({ selected: [...selected] });
  });

  updateCounter();
  el.append(h('div', { class: 'chips' }, chips), counter, h('div', { class: 'round-actions' }, lock));
  if (saved) {
    saved.selected.forEach((v) => selected.add(v));
    chips.forEach((chip) => chip.classList.toggle('selected', selected.has(Number(chip.dataset.value))));
    relock(lock);
  }
}
