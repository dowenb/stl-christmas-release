import { CHALLENGES } from './content.js';
import { CAST, COUNTDOWN_SECONDS, fillCast, playersText, setCast } from './cast.js';
import { scoreAnswer, maxPresents, totalMax, outcome } from './scoring.js';
import {
  createState, recordResult, isDelivered, applyNudge, delivered,
  routeDay, endingFor, loadState, saveState,
} from './state.js';
import { createTimer, formatClock } from './timer.js';
import { sleighBellAlarm } from './audio.js';
import { ROUNDS, TYPE_LABELS } from './rounds/index.js';
import { h } from './rounds/ui.js';

const $ = (id) => document.getElementById(id);
const storage = (() => { try { return window.localStorage; } catch { return null; } })();
const MAX = totalMax(CHALLENGES);

let state = loadState(storage);
let timer = null;
let current = null; // the open challenge, null on the tree
let locked = false;

// The host window (host.html) drives the timer and nudges, and sees the answer. Same-origin tabs only.
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('stl-xmas') : null;
function broadcast() {
  channel?.postMessage({
    type: 'status', challenge: current?.id ?? null, locked,
    remaining: timer?.remaining() ?? 0, running: !!timer?.running(),
    delivered: delivered(state, MAX), max: MAX,
  });
}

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
  broadcast();
}

const STAMPS = { full: '✔ DELIVERED', partial: '◐ PARTLY DELIVERED', none: '✘ NOT DELIVERED' };

function renderHome() {
  $('castLine').textContent = `Host: ${CAST.host} · Elves on duty: ${playersText(CAST)}`;
  $('grid').replaceChildren(...CHALLENGES.map((c, i) => {
    const done = isDelivered(state, c.id);
    const result = done && outcome(state.results[c.id], maxPresents(c));
    return h('button', { class: `present c${i % 6}${done ? ' delivered' : ''}`, onclick: () => openChallenge(c) },
      h('span', { class: 'bow' }, '🎀'),
      h('span', { class: 'num' }, String(c.id)),
      done ? h('span', { class: `stamp ${result}` }, STAMPS[result]) : null,
      h('span', { class: 'ptitle' }, fillCast(c.title)));
  }));
  renderMeter();
  $('releaseBtn').hidden = !CHALLENGES.every((c) => isDelivered(state, c.id));
}

function goHome() {
  timer?.pause();
  cancelCountdown();
  current = null;
  hideFreeze();
  renderHome();
  show('home');
}

/* ---------- challenge ---------- */
function renderClock(left) {
  $('clock').textContent = formatClock(left);
  $('clock').classList.toggle('warn', left > 0 && left <= 10 && timer?.running());
  broadcast();
}

/* ---------- pre-start countdown: 3, 2, 1, GO! then the timer starts ---------- */
let countdownHandle = null;
function cancelCountdown() {
  clearTimeout(countdownHandle);
  countdownHandle = null;
  $('countdown').classList.remove('show');
}
function countdown(n) {
  const num = $('countNum');
  num.textContent = n > 0 ? String(n) : 'GO! 🛷';
  num.classList.remove('pop-in'); void num.offsetWidth; num.classList.add('pop-in');
  $('countdown').classList.add('show');
  if (n > 0) countdownHandle = setTimeout(() => countdown(n - 1), 1000);
  else {
    timer.start();
    renderClock(timer.remaining());
    countdownHandle = setTimeout(cancelCountdown, 700);
  }
}

function openChallenge(c) {
  timer?.pause();
  cancelCountdown();
  current = c;
  locked = false;
  timer = createTimer({ seconds: c.seconds, onTick: renderClock, onExpire: codeFreeze });
  renderClock(c.seconds);

  $('cTag').textContent = `🎁 #${c.id} · ${TYPE_LABELS[c.type]}`;
  $('cTitle').textContent = fillCast(c.title);
  $('cPrompt').textContent = fillCast(c.prompt);
  $('reveal').hidden = true;
  $('round').replaceChildren();
  // A played present opens in its answered state: no countdown, no timer.
  ROUNDS[c.type]($('round'), c, (answer) => lockIn(c, answer), state.answers[c.id]);
  show('challenge');
  fitChallenge();
  if (!locked) countdown(COUNTDOWN_SECONDS);
}

// Shrink the challenge to fit the screen, reveal included, so nobody scrolls on stream.
// Never below 60% so text stays readable: past that the page scrolls as before.
// Transform, not zoom, so the match lines' offsets stay right.
function fitChallenge() {
  const inner = document.querySelector('.challenge-inner');
  inner.style.transform = inner.style.marginBottom = '';
  const cs = getComputedStyle($('challenge'));
  const room = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const z = Math.min(1, Math.max(0.6, room / (inner.offsetHeight || room)));
  if (z === 1) return;
  inner.style.transform = `scale(${z})`;
  inner.style.marginBottom = `${inner.offsetHeight * (z - 1)}px`; // the transform leaves the old height behind
}
window.addEventListener('resize', () => { if (current) fitChallenge(); });

function lockIn(c, answer) {
  timer?.pause();
  cancelCountdown();
  locked = true; // after the reveal the clock is done: no CODE FREEZE over it
  renderClock(timer.remaining());
  const n = scoreAnswer(c, answer);
  const max = maxPresents(c);
  state = recordResult(state, c.id, n, answer);
  save();

  const head = outcome(n, max) === 'full' ? `🎉 Full delivery! ${playersText(CAST)} delivered 🎁 × ${n}`
    : n > 0 ? `🛷 Partial delivery: 🎁 × ${n} of ${max}`
      : `🏠 Stuck in the chimney! 0 of ${max}, but there's a lesson in it`;
  $('rHead').textContent = head;
  $('rWhy').textContent = fillCast(c.why);
  $('rTalk').textContent = fillCast(c.talkAbout);
  $('reveal').hidden = false;
  fitChallenge();
  $('reveal').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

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
  $('eCount').textContent = `${playersText(CAST)} delivered ${n} of ${MAX} presents!`;
  $('eLine').textContent = line;
  $('snow').replaceChildren(...Array.from({ length: 40 }, () => h('span', {
    style: `left:${Math.random() * 100}%;animation-duration:${4 + Math.random() * 6}s;animation-delay:${-Math.random() * 8}s`,
  }, ['❄️', '🎁', '⭐', '🎄'][Math.floor(Math.random() * 4)])));
  sleighBellAlarm();
  show('ending');
}
$('releaseBtn').onclick = showEnding;

/* ---------- host window (H opens it) ---------- */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideFreeze();
  if (e.key.toLowerCase() !== 'h' || e.metaKey || e.ctrlKey || e.altKey) return;
  window.open('host.html', 'stl-host', 'popup,width=640,height=900');
});
function nudge(delta) {
  state = applyNudge(state, delta, MAX);
  save();
  renderMeter();
}
if (channel) {
  channel.onmessage = ({ data: m }) => {
    if (m.type === 'timer' && current && !locked) {
      cancelCountdown();
      if (m.action === 'add') timer.add(m.delta);
      else timer[m.action]();
      renderClock(timer.remaining());
    }
    if (m.type === 'nudge') nudge(m.delta);
    if (m.type === 'cast') {
      setCast(m.cast);
      renderHome();
      if (current) {
        $('cTitle').textContent = fillCast(current.title);
        $('cPrompt').textContent = fillCast(current.prompt);
        $('rWhy').textContent = fillCast(current.why);
        $('rTalk').textContent = fillCast(current.talkAbout);
      }
    }
    if (m.type === 'resetShow') {
      state = createState();
      save();
      $('home').classList.remove('started'); // back to the start screen
      goHome();
    }
    broadcast(); // also answers the host's 'hello'
  };
}

$('lights').replaceChildren(...Array.from({ length: 30 }, (_, i) => h('span', { class: `bulb b${i % 4}` })));
$('homeSnow').replaceChildren(...Array.from({ length: 24 }, () => h('span', {
  style: `left:${Math.random() * 100}%;animation-duration:${8 + Math.random() * 8}s;animation-delay:${-Math.random() * 12}s`,
}, '❄️')));
// A fresh show opens on the start screen; a refresh mid-show goes straight back to the tree.
$('home').classList.toggle('started', Object.keys(state.results).length > 0);
renderHome();

/* ---------- START THE SPRINT: snow wall wipes to the tree ---------- */
$('goBtn').onclick = async () => {
  const start = () => $('home').classList.add('started');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return start();
  const rush = $('rush');
  rush.classList.add('show');
  // In: the solid snow covers the whole screen (its fading edge is off to the left).
  await rush.animate([{ transform: 'translateX(calc(-130vw - 900px))' }, { transform: 'translateX(-30vw)' }],
    { duration: 1100, easing: 'ease-in', fill: 'forwards' }).finished;
  start();
  // Out: the snow clears off to the right, revealing the tree.
  await rush.animate([{ transform: 'translateX(-30vw)' }, { transform: 'translateX(110vw)' }],
    { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished;
  rush.classList.remove('show');
};
