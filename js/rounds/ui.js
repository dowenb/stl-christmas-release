// Tiny DOM helpers shared by the round renderers.
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.flat().filter((c) => c != null));
  return el;
}

// Presents badge shown on each item after the reveal.
export const presentsBadge = (n) => h('span', { class: 'pbadge' }, n ? `+${n} 🎁` : '0');

// Colour class for an item worth n presents.
export const worthClass = (n) => (n >= 2 ? 'p2' : n === 1 ? 'p1' : 'p0');

// The round's "Lock it in" button. Fires once, then the round is read-only.
export function lockButton(onLock) {
  const btn = h('button', { class: 'btn btn-lock', disabled: true }, '🔒 LOCK IT IN');
  btn.addEventListener('click', () => {
    if (btn.dataset.locked) return;
    btn.dataset.locked = '1';
    btn.disabled = true;
    btn.textContent = '🔒 LOCKED';
    onLock();
  });
  return btn;
}

// Lock a round in with a saved answer already applied (revisiting a played present).
export function relock(btn) {
  btn.disabled = false;
  btn.click();
}

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
