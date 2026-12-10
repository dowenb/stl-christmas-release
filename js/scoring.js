// Presents earned for an answer. Answer shapes per type:
// choice/myth/hottake {optionIndex}; emoji {solved, revealed};
// boundaries {selected:number[]}; match {links:[termIdx, descIdx][]}; bug {selected:string[]}
export function scoreAnswer(c, a) {
  switch (c.type) {
    case 'choice': case 'myth': case 'hottake':
      return c.options[a.optionIndex]?.presents ?? 0;
    case 'emoji':
      if (!a.solved) return 0;
      return Math.max(1, Math.min(4, 6 - a.revealed)); // 1-2 emojis: 4, then one less per reveal
    case 'boundaries':
      return new Set(a.selected.filter((v) => c.edges.includes(v))).size;
    case 'match':
      return a.links.filter(([t, d]) => t === d).length;
    case 'bug':
      return c.hotspots.filter((h) => a.selected.includes(h.id)).reduce((n, h) => n + h.presents, 0);
    default:
      throw new Error(`Unknown challenge type: ${c.type}`);
  }
}

export function maxPresents(c) {
  switch (c.type) {
    case 'choice': case 'myth': case 'hottake':
      return Math.max(...c.options.map((o) => o.presents));
    case 'emoji': return 4;
    case 'boundaries': return c.edges.length;
    case 'match': return c.pairs.length;
    case 'bug':
      return c.hotspots.map((h) => h.presents).sort((x, y) => y - x).slice(0, c.picks).reduce((n, p) => n + p, 0);
    default:
      throw new Error(`Unknown challenge type: ${c.type}`);
  }
}

// How a delivered present went: 'full', 'partial' or 'none'.
export const outcome = (n, max) => (n >= max ? 'full' : n > 0 ? 'partial' : 'none');

export const totalMax =(challenges) => challenges.reduce((n, c) => n + maxPresents(c), 0);
