// Finds the shortest way from any position. The levels are proved with it, and the hat uses it to point.
import { begin, DIRS, type Dir, keyOf, type Level, move, type State } from './rules';

export interface Found { moves: Dir[]; states: number; ways: number }
/** `item`: he has to pick up what she dropped as well. Null: there is no way (or more than `limit` pages to look at: then `gaveUp`). */
export function solve(l: Level, from: State = begin(l), item = false, limit = 400_000): (Found & { gaveUp?: false }) | { moves?: undefined; gaveUp: boolean; states: number } {
  const list: State[] = [from], prev: number[] = [-1], how: number[] = [-1], ways: number[] = [1], depth: number[] = [0], seen = new Map<string, number>([[keyOf(from), 0]]);
  let best = -1, sum = 0;
  for (let i = 0; i < list.length; i++) {
    if (best >= 0 && depth[i]! >= best) break;
    if (list.length > limit) return { gaveUp: true, states: list.length };
    for (const d of DIRS) {
      const t = move(l, list[i]!, d); if (typeof t === 'string') continue;
      if (t.won) { if (item && !t.item) continue; if (best < 0) { best = depth[i]! + 1; prev.push(i); how.push(d); } sum += ways[i]!; continue; }
      const k = keyOf(t), have = seen.get(k); if (have !== undefined) { if (depth[have] === depth[i]! + 1) ways[have]! += ways[i]!; continue; }
      if (best >= 0) continue;
      seen.set(k, list.length); list.push(t); prev.push(i); how.push(d); ways.push(ways[i]!); depth.push(depth[i]! + 1);
    }
  }
  if (best < 0) return { gaveUp: false, states: list.length };
  const moves: Dir[] = []; let i = prev.length - 1; for (; prev[i]! >= 0; i = prev[i]!) moves.push(how[i] as Dir);
  return { moves: moves.reverse(), states: list.length, ways: sum };
}
