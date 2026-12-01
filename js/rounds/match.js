// Click a term, then a description, to link them. Click a linked item to unlink it.
import { h, lockButton, shuffle, relock } from './ui.js';

export function render(el, c, onLocked, saved) {
  const links = new Map(); // termIndex -> descIndex (original pair index)
  let active = null;

  const terms = c.pairs.map((p, i) => h('button', { class: 'mterm', onclick: () => {
    if (lock.dataset.locked) return;
    if (links.has(i)) links.delete(i);
    active = active === i ? null : i;
    paint();
  } }, p.term));

  const descOrder = shuffle(c.pairs.map((_, i) => i));
  const descs = new Map(descOrder.map((d) => [d, h('button', { class: 'mdesc', onclick: () => {
    if (lock.dataset.locked) return;
    const owner = [...links].find(([, dd]) => dd === d)?.[0];
    if (owner != null) links.delete(owner);
    if (active != null) { links.set(active, d); active = null; }
    paint();
  } }, c.pairs[d].description)]));

  function paint() {
    terms.forEach((t, i) => {
      t.classList.toggle('selected', active === i);
      t.dataset.link = links.has(i) ? i + 1 : '';
    });
    descs.forEach((d) => { d.dataset.link = ''; });
    links.forEach((d, t) => { descs.get(d).dataset.link = t + 1; });
    lock.disabled = links.size === 0;
  }

  const lock = lockButton(() => {
    terms.forEach((t, i) => {
      const right = links.get(i) === i;
      t.disabled = true;
      t.classList.add('revealed', right ? 'p2' : 'p0');
      if (!right) t.append(h('span', { class: 'mfix' }, `✔ ${c.pairs[i].description}`));
    });
    descs.forEach((d, i) => {
      d.disabled = true;
      const t = [...links].find(([, dd]) => dd === i)?.[0];
      d.classList.add('revealed', t === i ? 'p2' : 'p0');
    });
    onLocked({ links: [...links] });
  });

  el.append(
    h('div', { class: 'match' }, h('div', { class: 'mcol' }, terms), h('div', { class: 'mcol' }, [...descs.values()])),
    h('div', { class: 'round-actions' }, lock),
  );
  paint();
  if (saved) {
    saved.links.forEach(([t, d]) => links.set(t, d));
    paint();
    relock(lock);
  }
}
