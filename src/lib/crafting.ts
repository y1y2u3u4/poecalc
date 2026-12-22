export interface Mod {
  id: string;
  group: string;
  side: string;
  weight: number;
  tags: string[];
  essence?: string;
}

export const prices = {
  Chaos: 1, Alteration: 0.1, Augmentation: 0.03, Essence: 2,
  Resonator: 1, Pristine: 2, Jagged: 1, Scorched: 1, Frigid: 1, Metallic: 1, Harvest: 3,
};

const fossils = {
  Pristine: ["life", "defences"], Jagged: ["physical", "chaos"],
  Scorched: ["fire", "cold"], Frigid: ["cold", "fire"], Metallic: ["lightning", "physical"],
};
const harvest = ["life", "defences", "physical", "fire", "cold", "lightning", "chaos", "attack", "caster", "critical", "speed"];

export function reweight(pool: Mod[], more: string, blocked?: string) {
  return pool.map(m => ({
    ...m, weight: blocked && m.tags.includes(blocked) ? 0 : m.weight * (m.tags.includes(more) ? 10 : 1),
  }));
}

// Wrong tiers of a target group end the attempt. Other groups with equal
// weight and side are interchangeable, so one branch represents all of them.
export function probability(pool: Mod[], targets: Mod[], counts: [number, number][], cap = 3, forced?: Mod) {
  if (new Set(targets.map(m => m.group)).size !== targets.length) return 0;
  const groups = new Map<string, { prefix: boolean; total: number; hit: number; wanted: boolean }>();
  for (const m of pool) {
    if (m.group === forced?.group || !m.weight) continue;
    const group = groups.get(m.group) ?? {
      prefix: m.side === "prefix", total: 0, hit: 0, wanted: targets.some(t => t.group === m.group),
    };
    group.total += m.weight;
    if (targets.some(t => t.id === m.id)) group.hit += m.weight;
    groups.set(m.group, group);
  }
  const remaining = targets.filter(t => t.id !== forced?.id);
  const buckets = new Map<string, { prefix: boolean; total: number; hit: number; n: number }>();
  for (const [name, g] of groups) {
    const key = g.wanted ? name : String(g.prefix) + g.total;
    const bucket = buckets.get(key) ?? { ...g, n: 0 };
    bucket.n++;
    buckets.set(key, bucket);
  }
  const rows = [...buckets.values()];
  if (rows.filter(g => g.hit).length !== remaining.length) return 0;
  const max = Math.max(...counts.map(([size]) => size));
  const memo = new Map<string, number>();
  function draw(p: number, s: number, need: number): number {
    if (!need) return counts.reduce((sum, [size, chance]) => sum + (size >= p+s ? chance : 0), 0);
    if (p+s+need > max) return 0;
    const key = rows.map(g => g.n).join(",");
    const cached = memo.get(key);
    if (cached !== undefined) return cached;
    let total = 0, success = 0;
    for (const g of rows) {
      if (!g.n || (g.prefix ? p : s) >= cap) continue;
      total += g.n * g.total;
      if (!g.hit && p+s+need === max) continue;
      const weight = g.n * (g.hit || g.total);
      g.n--;
      success += weight * draw(p + Number(g.prefix), s + Number(!g.prefix), need - Number(!!g.hit));
      g.n++;
    }
    const result = total ? success / total : 0;
    memo.set(key, result);
    return result;
  }
  return draw(Number(forced?.side === "prefix"), Number(forced?.side === "suffix"), remaining.length);
}

export function magic(pool: Mod[], targets: Mod[]) {
  if (new Set(targets.map(t => t.side)).size !== targets.length) return null;
  const odds = targets.map(t => t.weight / pool.reduce((sum, m) => sum + (m.side === t.side ? m.weight : 0), 0));
  const hit = odds.reduce((a, b) => a*b, 1);
  return {
    alteration: odds.length === 1 ? 0.75 * hit : 0.5 * hit,
    augmented: hit,
    augmentUse: odds.length === 1 ? 0.25 : 0.25 * (odds[0] + odds[1]),
  };
}

export function solve(pool: Mod[], targets: Mod[], price: typeof prices, jewel = false) {
  if (!targets.length || targets.length > 3 || new Set(targets.map(t => t.group)).size !== targets.length
    || targets.some(t => !pool.some(m => m.id === t.id))) return [];
  const counts: [number, number][] = jewel ? [[3, 0.5], [4, 0.5]] : [[4, 8/12], [5, 3/12], [6, 1/12]];
  const routes: { name: string; p: number; attempts: number; cost: number }[] = [];
  function add(name: string, p: number, unit: number) {
    if (p > 0) routes.push({ name, p, attempts: 1/p, cost: unit/p });
  }
  function rare(name: string, mods: Mod[], unit: number, forced?: Mod) {
    add(name, probability(mods, targets, counts, jewel ? 2 : 3, forced), unit);
  }
  rare("Chaos Orb spam", pool, price.Chaos);
  const alt = magic(pool, targets);
  if (alt) add("Alteration + Augment (magic)", alt.augmented, price.Alteration + alt.augmentUse * price.Augmentation);
  for (const target of targets) {
    if (target.essence) rare(target.essence, pool, price.Essence, target);
  }
  for (const key of Object.keys(fossils) as (keyof typeof fossils)[]) {
    const [more, blocked] = fossils[key];
    rare(key + " Fossil", reweight(pool, more, blocked), price[key] + price.Resonator);
  }
  const tags = new Set(targets.flatMap(m => m.tags));
  for (const tag of harvest.filter(t => tags.has(t))) {
    rare("Harvest reforge " + tag + " (approx.)", reweight(pool, tag), price.Harvest);
  }
  return routes.sort((a,b) => a.cost - b.cost);
}
