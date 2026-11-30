import { CHALLENGES } from './content.js';
import { CAST, fillCast, playersText } from './cast.js';
import { scoreAnswer, maxPresents, totalMax } from './scoring.js';
import {
  createState, recordResult, isDelivered, applyNudge, delivered,
  routeDay, endingFor, loadState, saveState,
} from './state.js';
import { createTimer } from './timer.js';
import { sleighBellAlarm } from './audio.js';
import { ROUNDS, TYPE_LABELS } from './rounds/index.js';
import { h } from './rounds/ui.js';

const $ = (id) => document.getElementById(id);
const storage = (() => { try { return window.localStorage; } catch { return null; } })();
const MAX = totalMax(CHALLENGES);
const PLAYERS = playersText(CAST);

let state = loadState(storage);
let timer = null;

function save() { saveState(storage, state); }

function show(id) {
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === id));
  window.scrollTo(0, 0);
}

/* ---------- home ---------- */
function renderMeter() {
  const n = delivered(state, MAX);
  const pct = (100 * n) / MAX;
  $('meterFill').style.width = `${pct}%`;
  $('sleigh').style.left = `${pct}%`;
  const day = routeDay(n, MAX);
  $('sleighDay').textContent = day === 25 ? 'SHIPPED! 🎉' : `${day} DEC`;
  $('meterCount').textContent = `${n} of ${MAX} presents delivered`;
}

function renderHome() {
  $('castLine').textContent = `Host: ${CAST.host} · Elves on duty: ${PLAYERS}`;
  $('grid').replaceChildren(...CHALLENGES.map((c, i) => {
    const done = isDelivered(state, c.id);
    return h('button', { class: `present c${i % 6}${done ? ' delivered' : ''}`, onclick: () => openChallenge(c) },
      h('span', { class: 'bow' }, '🎀'),
      h('span', { class: 'num' }, String(c.id)),
      done ? h('span', { class: 'stamp' }, '✔ DELIVERED') : null,
      h('span', { class: 'ptitle' }, fillCast(c.title)));
  }));
  renderMeter();
  $('releaseBtn').hidden = !CHALLENGES.every((c) => isDelivered(state, c.id));
}

function goHome() {
  timer?.pause();
  hideFreeze();
  renderHome();
  show('home');
}

/* ---------- challenge ---------- */
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function renderClock(left) {
  $('clock').textContent = fmt(left);
  $('clock').classList.toggle('warn', left > 0 && left <= 10 && timer?.running());
}

const TIMER_BUTTONS = ['startBtn', 'pauseBtn', 'resetBtn', 'minusBtn', 'plusBtn'];
const setTimerButtons = (on) => TIMER_BUTTONS.forEach((id) => { $(id).disabled = !on; });

function openChallenge(c) {
  timer?.pause();
  timer = createTimer({ seconds: c.seconds, onTick: renderClock, onExpire: codeFreeze });
  setTimerButtons(true);
  renderClock(c.seconds);

  $('cTag').textContent = `🎁 #${c.id} · ${TYPE_LABELS[c.type]}`;
  $('cTitle').textContent = fillCast(c.title);
  $('cPrompt').textContent = fillCast(c.prompt);
  $('reveal').hidden = true;
  $('round').replaceChildren();
  ROUNDS[c.type]($('round'), c, (answer) => lockIn(c, answer));
  show('challenge');
}

function lockIn(c, answer) {
  timer?.pause();
  setTimerButtons(false); // after the reveal the clock is done: no CODE FREEZE over it
  renderClock(timer.remaining());
  const n = scoreAnswer(c, answer);
  const max = maxPresents(c);
  state = recordResult(state, c.id, n);
  save();

  const head = n >= max ? `🎉 Full delivery! ${PLAYERS} delivered 🎁 × ${n}`
    : n > 0 ? `🛷 Partial delivery: 🎁 × ${n} of ${max}`
      : `🏠 Stuck in the chimney! 0 of ${max}, but there's a lesson in it`;
  $('rHead').textContent = head;
  $('rWhy').textContent = fillCast(c.why);
  $('rTalk').textContent = fillCast(c.talkAbout);
  $('reveal').hidden = false;
  $('reveal').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

$('startBtn').onclick = () => { timer.start(); renderClock(timer.remaining()); };
$('pauseBtn').onclick = () => { timer.pause(); renderClock(timer.remaining()); };
$('resetBtn').onclick = () => timer.reset();
$('minusBtn').onclick = () => timer.add(-15);
$('plusBtn').onclick = () => timer.add(15);
$('backBtn').onclick = goHome;
$('endBackBtn').onclick = goHome;

/* ---------- CODE FREEZE (time's up: pacing only, never affects presents) ---------- */
const FREEZE_LINES = [
  'The sleigh is leaving. Final answers, please!',
  'Rudolph is tapping his hoof…',
  'The Elf Product Owner needs an answer!',
  'Merge window closing. Lock it in!',
];

function starPoints(cx, cy, spikes, outer, inner) {
  const p = [];
  let rot = -Math.PI / 2;
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    p.push(`${(cx + Math.cos(rot) * r).toFixed(1)},${(cy + Math.sin(rot) * r).toFixed(1)}`);
    rot += step;
  }
  return p.join(' ');
}
const FRONT_INNER = 58;
$('starBack').setAttribute('points', starPoints(100, 100, 16, 100, 66));
$('starFront').setAttribute('points', starPoints(100, 100, 16, 88, FRONT_INNER));

// Keep the label inside the star's inner circle (ported from the original game).
function fitFreezeText() {
  const label = $('burst').querySelector('.label');
  label.style.maxWidth = '';
  label.style.transform = '';
  const box = $('burst').offsetWidth * (FRONT_INNER / 100) / 2 * Math.SQRT2 * 0.94;
  label.style.maxWidth = `${box}px`;
  const scale = Math.min(1, box / label.scrollWidth, box / label.scrollHeight);
  label.style.transform = `scale(${scale.toFixed(3)})`;
}

function codeFreeze() {
  $('freezeLine').textContent = FREEZE_LINES[Math.floor(Math.random() * FREEZE_LINES.length)];
  $('freeze').classList.add('show');
  requestAnimationFrame(fitFreezeText);
  const b = $('burst');
  b.classList.remove('pop-in'); void b.offsetWidth; b.classList.add('pop-in');
  setTimeout(() => { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }, 260);
  sleighBellAlarm();
}
function hideFreeze() { $('freeze').classList.remove('show'); }
$('freeze').addEventListener('click', hideFreeze);
window.addEventListener('resize', () => { if ($('freeze').classList.contains('show')) fitFreezeText(); });

/* ---------- ending ---------- */
function showEnding() {
  const n = delivered(state, MAX);
  const { title, line } = endingFor(n, MAX);
  $('eTitle').textContent = title;
  $('eCount').textContent = `${PLAYERS} delivered ${n} of ${MAX} presents!`;
  $('eLine').textContent = line;
  $('snow').replaceChildren(...Array.from({ length: 40 }, () => h('span', {
    style: `left:${Math.random() * 100}%;animation-duration:${4 + Math.random() * 6}s;animation-delay:${-Math.random() * 8}s`,
  }, ['❄️', '🎁', '⭐', '🎄'][Math.floor(Math.random() * 4)])));
  sleighBellAlarm();
  show('ending');
}
$('releaseBtn').onclick = showEnding;

/* ---------- host panel (H) ---------- */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideFreeze();
  if (e.key.toLowerCase() !== 'h' || e.metaKey || e.ctrlKey || e.altKey) return;
  $('host').hidden = !$('host').hidden;
});
function nudge(delta) {
  state = applyNudge(state, delta, MAX);
  save();
  renderMeter();
}
$('nudgeDown').onclick = () => nudge(-1);
$('nudgeUp').onclick = () => nudge(1);
$('resetShow').onclick = () => {
  if (!confirm('Reset the whole show? All delivered presents go back under the tree.')) return;
  state = createState();
  save();
  goHome();
};

renderHome();
