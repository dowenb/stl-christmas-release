// The host window: timer, nudges, reset and the current answer. Talks to the game over BroadcastChannel.
import { CHALLENGES } from './content.js';
import { CAST, castFrom, fillCast, setCast } from './cast.js';
import { answerLines } from './answers.js';
import { formatClock } from './timer.js';
import { TYPE_LABELS } from './rounds/index.js';
import { h } from './rounds/ui.js';

const $ = (id) => document.getElementById(id);
const channel = new BroadcastChannel('stl-xmas');
const send = (m) => channel.postMessage(m);
let shownId;

channel.onmessage = ({ data: m }) => {
  if (m.type !== 'status') return;
  $('hCount').textContent = `🎁 ${m.delivered} of ${m.max}`;
  const c = CHALLENGES.find((x) => x.id === m.challenge);
  $('hStatus').textContent = c ? '' : 'On the tree: pick a present on the shared screen.';
  $('hChallenge').hidden = !c;
  if (!c) { shownId = null; return; }
  if (c.id !== shownId) {
    shownId = c.id;
    $('hTag').textContent = `🎁 #${c.id} · ${TYPE_LABELS[c.type]}`;
    $('hTitle').textContent = fillCast(c.title);
    $('hAnswer').replaceChildren(...answerLines(c).map((line) => h('li', {}, fillCast(line))));
  }
  $('hClock').textContent = m.locked ? `${formatClock(m.remaining)} · LOCKED` : formatClock(m.remaining);
  document.querySelectorAll('[data-action]').forEach((b) => { b.disabled = m.locked; });
};

document.querySelectorAll('[data-action]').forEach((b) => {
  b.onclick = () => send({ type: 'timer', action: b.dataset.action, delta: Number(b.dataset.delta) });
});
$('nudgeDown').onclick = () => send({ type: 'nudge', delta: -1 });
$('nudgeUp').onclick = () => send({ type: 'nudge', delta: 1 });
$('resetShow').onclick = () => {
  if (confirm('Reset the whole show? All delivered presents go back under the tree.')) send({ type: 'resetShow' });
};
$('castHost').value = CAST.host;
$('castPlayers').value = CAST.players.join(', ');
$('castForm').onsubmit = (e) => {
  e.preventDefault();
  setCast(castFrom($('castHost').value, $('castPlayers').value));
  $('castHost').value = CAST.host;
  $('castPlayers').value = CAST.players.join(', ');
  shownId = null; // redraw the answer with the new names on the next status
  send({ type: 'cast', cast: CAST });
};
send({ type: 'hello' });
