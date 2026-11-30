// CODE FREEZE alarm: the original klaxon, retuned as jingling sleigh bells (Web Audio, no files).
let ctx = null;

export function sleighBellAlarm() {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    // Two bell notes alternating fast, like a shaken harness, then a big chime.
    const seq = [];
    for (let i = 0; i < 12; i++) seq.push([i % 2 ? 1568 : 2093, i * 0.09, 0.25]);
    seq.push([1047, 1.15, 1.2], [1319, 1.15, 1.2], [1568, 1.15, 1.2]);
    for (const [f, t, len] of seq) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      o.connect(g);
      g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, now + t);
      g.gain.exponentialRampToValueAtTime(0.28, now + t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + t + len);
      o.start(now + t);
      o.stop(now + t + len + 0.05);
    }
  } catch { /* no audio available: the visual CODE FREEZE still shows */ }
}
