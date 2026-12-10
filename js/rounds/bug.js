// A mock elf app. Tap up to `picks` rows that look like bugs.
import { h, lockButton, presentsBadge, worthClass, relock } from './ui.js';

export function render(el, c, onLocked, saved) {
  const selected = new Set();
  const counter = h('div', { class: 'picks-left' });
  const updateCounter = () => { counter.textContent = `${c.picks - selected.size} of ${c.picks} picks left`; };

  const rows = c.hotspots.map((spot) => {
    const row = h('button', { class: 'hotspot', onclick: () => {
      if (lock.dataset.locked) return;
      if (selected.has(spot.id)) selected.delete(spot.id);
      else if (selected.size < c.picks) selected.add(spot.id);
      row.classList.toggle('selected', selected.has(spot.id));
      lock.disabled = selected.size === 0;
      updateCounter();
    } }, h('span', { class: 'hlabel' }, spot.label));
    return row;
  });

  const lock = lockButton(() => {
    rows.forEach((row, i) => {
      const spot = c.hotspots[i];
      row.disabled = true;
      row.classList.add('revealed', worthClass(spot.presents));
      row.append(presentsBadge(spot.presents), h('span', { class: 'hnote' }, spot.note));
    });
    counter.textContent = '';
    onLocked({ selected: [...selected] });
  });

  updateCounter();
  el.append(
    h('div', { class: 'mockapp' }, h('div', { class: 'mockbar' }, '🎅 ', c.title, h('span', {}, '● ● ●')), rows),
    counter,
    h('div', { class: 'round-actions' }, lock),
  );
  if (saved) {
    saved.selected.forEach((id) => selected.add(id));
    rows.forEach((row, i) => row.classList.toggle('selected', selected.has(c.hotspots[i].id)));
    relock(lock);
  }
}
