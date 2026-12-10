// Click a term, then a description, to link them. Click a linked item to unlink it.
import { h, lockButton, shuffle, relock } from './ui.js';

export function render(el, c, onLocked, saved) {
  const links = new Map(); // termIndex -> descIndex (original pair index)
  let active = null;

  const terms = c.pairs.map((p, i) => h('button', { class: 'mterm', style: `--tc: var(--l${i + 1})`, onclick: () => {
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
    drawLines();
  }

  // A line from each linked term to its description. Offsets, not screen rects, so a scaled stage still lines up.
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'mlines');
  function drawLines() {
    svg.replaceChildren(...[...links].map(([t, d]) => {
      const a = terms[t], b = descs.get(d);
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', a.offsetLeft + a.offsetWidth);
      line.setAttribute('y1', a.offsetTop + a.offsetHeight / 2);
      line.setAttribute('x2', b.offsetLeft);
      line.setAttribute('y2', b.offsetTop + b.offsetHeight / 2);
      line.setAttribute('class', lock.dataset.locked ? (t === d ? 'p2' : 'p0') : `l${t + 1}`); // term colour until the reveal
      return line;
    }));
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
    drawLines();
    onLocked({ links: [...links] });
  });

  const wrap = h('div', { class: 'match' }, svg, h('div', { class: 'mcol' }, terms), h('div', { class: 'mcol' }, [...descs.values()]));
  new ResizeObserver(drawLines).observe(wrap); // redraw once on screen, and when the reveal or window resizes it
  el.append(
    wrap,
    h('div', { class: 'round-actions' }, lock),
  );
  paint();
  if (saved) {
    saved.links.forEach(([t, d]) => links.set(t, d));
    paint();
    relock(lock);
  }
}
