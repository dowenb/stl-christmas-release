// What the host sees before the reveal: every answer with its presents.
export function answerLines(c) {
  switch (c.type) {
    case 'choice': case 'myth': case 'hottake':
      return c.options.map((o, i) => `🎁 ${o.presents} · ${String.fromCharCode(65 + i)}. ${o.text}`);
    case 'emoji': return [c.answer];
    case 'boundaries': return [`Boundaries: ${c.edges.join(', ')}`];
    case 'match': return c.pairs.map((p) => `${p.term} → ${p.description}`);
    case 'bug': return c.hotspots.map((s) => `🎁 ${s.presents} · ${s.label}`);
    default: throw new Error(`Unknown challenge type: ${c.type}`);
  }
}
