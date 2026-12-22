import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { magic, prices, probability, reweight, solve } from "../src/lib/crafting.ts";
import data from "../src/lib/crafting.json" with { type: "json" };

const mod = (id, weight = 1, side = "prefix", group = id) =>
  ({ id, weight, side, group, tags: [] });
const a = mod("a");
const b = mod("b");
const c = mod("c", 1, "suffix");
const d = mod("d", 1, "suffix");
const once = [[1, 1]];

test("equal weights give 1/2 on one draw and certainty on two", () => {
  assert.equal(probability([a, b], [a], once), 0.5);
  assert.equal(probability([a, b], [a], [[2, 1]]), 1);
});

test("one alteration hits a 1:3 prefix with probability 3/4 × 1/4", () => {
  const pool = [a, mod("b", 3), c, d];
  assert.deepEqual(magic(pool, [a]), { alteration: 0.1875, augmented: 0.25, augmentUse: 0.25 });
  assert.deepEqual(magic(pool, [a, c]), { alteration: 0.0625, augmented: 0.125, augmentUse: 0.1875 });
  assert.equal(magic(pool, [a, b]), null);
});

test("wrong tiers consume the group and cannot be followed by the target", () => {
  const other = mod("a2", 3, "prefix", "a");
  assert.equal(probability([a, other, c], [a, other], [[2, 1]]), 0);
  assert.equal(probability([a, other, c], [a, c], [[2, 1]]), 0.25);
  assert.equal(probability([a, other, c], [a, c], [[2, 1]], 3, a), 1);
});

test("slot caps and rare counts affect otherwise identical rolls", () => {
  assert.equal(probability([a, b, c, d], [a, b], [[2, 1]], 1), 0);
  const pool = [a, b, mod("e"), c, d, mod("f", 1, "suffix")];
  const chaos = solve(pool, [a], prices).find(r => r.name === "Chaos Orb spam");
  assert.ok(Math.abs(chaos.p - (4*8 + 5*3 + 6)/72) < 1e-12);
  assert.deepEqual(solve(pool, pool.slice(0, 3), prices, true), []);
});

test("1/2 at 3 chaos gives two attempts and six chaos, prices reorder results", () => {
  const pool = [a, b, c, d];
  const costs = { ...prices, Alteration: 2.75, Augmentation: 1, Chaos: 9, Resonator: 10 };
  const [best] = solve(pool, [a], costs);
  assert.match(best.name, /Alteration/);
  assert.deepEqual([best.p, best.attempts, best.cost], [0.5, 2, 6]);
  assert.equal(solve(pool, [a], { ...costs, Chaos: 1 })[0].name, "Chaos Orb spam");
});

test("fossil blocks take precedence, essence forces a slot and Harvest uses tags", () => {
  const fire = { ...a, tags: ["fire"], essence: "Deafening Essence of Anger" };
  const cold = { ...b, tags: ["fire", "cold"] };
  assert.deepEqual(reweight([fire, cold, c], "fire", "cold").map(m => m.weight), [10, 0, 1]);
  const routes = solve([fire, cold, c, d], [fire], prices);
  assert.equal(routes.find(r => r.name === fire.essence).p, 1);
  assert.ok(routes.some(r => r.name.includes("Harvest reforge fire")));
  assert.ok(!routes.some(r => r.name.includes("Frigid")));
  assert.deepEqual(solve([c, d], [fire], prices), []);
});

test("all representative pools have positive weights and groups confined to one side", () => {
  assert.equal(Object.keys(data.pools).length, 10);
  for (const { mods } of Object.values(data.pools)) {
    const sides = new Map();
    assert.equal(new Set(mods.map(m => m.id)).size, mods.length);
    for (const m of mods) {
      assert.ok(m.level > 0 && m.tier > 0 && m.weight > 0 && m.text);
      assert.ok(["prefix", "suffix"].includes(m.side));
      assert.equal(sides.get(m.group) ?? m.side, m.side);
      sides.set(m.group, m.side);
    }
  }
  assert.equal(data.pools.Boots.mods.find(m => m.id === "MovementVelocity6").level, 86);
  assert.ok(data.pools.Jewel.mods.every(m => !m.essence));
});

test("solver is discoverable through all tool and guide entry points", () => {
  for (const file of ["public/llms.txt", "src/app/sitemap.ts", "src/app/page.tsx",
    "src/components/Header.tsx", "src/components/Footer.tsx",
    "src/app/chromatic-orb-recipe/page.tsx", "src/app/vorici-calculator/page.tsx"]) {
    assert.match(readFileSync(file, "utf8"), /\/poe-crafting-solver/, file);
  }
});
