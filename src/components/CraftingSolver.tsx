"use client";

import { useState } from "react";
import data from "@/lib/crafting.json";
import { type Mod, prices, solve } from "@/lib/crafting";

type Base = keyof typeof data.pools;
type Affix = Mod & { level: number; text: string; tier: number };
type Price = keyof typeof prices;
const format = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 4 });

function parsePrices(inputs: Partial<Record<Price, string>>) {
  const costs = { ...prices };
  for (const key of Object.keys(inputs) as Price[]) {
    const value = Number(inputs[key]);
    if (!Number.isFinite(value) || value <= 0) return null;
    costs[key] = value;
  }
  return costs;
}

export default function CraftingSolver() {
  const [base, setBase] = useState<Base>("Boots");
  const [level, setLevel] = useState("86");
  const [ids, setIds] = useState(["MovementVelocity6", "FireResist8"]);
  const [inputs, setInputs] = useState<Partial<Record<Price, string>>>({});
  const validLevel = Number.isInteger(+level) && +level >= 1 && +level <= 100;
  const mods: Affix[] = data.pools[base].mods;
  const targets = mods.filter(m => ids.includes(m.id));
  const locked = targets.some(m => m.level > +level);
  const costs = parsePrices(inputs);
  const routes = costs && validLevel && !locked
    ? solve(mods.filter(m => m.level <= +level), targets, costs, base === "Jewel")
    : [];

  return (
    <section className="poe-frame">
      <div className="poe-frame-header text-poe-gold-light">PoE 1 · Choose your item</div>
      <div className="poe-frame-body space-y-4 text-sm">
        <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-3">
          <label>Base category
            <select className="block w-full mt-1" value={base} onChange={e => {
              setBase(e.target.value as Base);
              setIds([]);
            }}>
              {Object.entries(data.pools).map(([key, pool]) =>
                <option key={key} value={key}>{key} · {pool.name}</option>)}
            </select>
          </label>
          <label>Item level
            <input className="block w-full mt-1" type="number" min="1" max="100" value={level}
              onChange={e => setLevel(e.target.value)} />
          </label>
        </div>
        <fieldset className="space-y-2">
          <legend className="mb-1">Target affixes · exact tiers, up to three</legend>
          {Array.from({ length: Math.min(ids.length + 1, 3) }, (_, i) => (
            <select key={i} aria-label={`Target affix ${i + 1}`} className="block w-full truncate"
              value={ids[i] ?? ""} onChange={e => {
                const next = [...ids];
                next[i] = e.target.value;
                setIds(next.filter(Boolean));
              }}>
              <option value="">{ids[i] ? "Remove target" : "Choose an affix…"}</option>
              {["prefix", "suffix"].map(side => (
                <optgroup key={side} label={side === "prefix" ? "Prefixes" : "Suffixes"}>
                  {mods.filter(m => m.side === side).map(m => (
                    <option key={m.id} value={m.id} disabled={m.level > +level ||
                      targets.some(t => t.id !== ids[i] && t.group === m.group)}>
                      {side} T{m.tier} · {m.text} · ilvl {m.level}{m.essence ? " · Essence" : ""}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          ))}
        </fieldset>
        <details>
          <summary className="cursor-pointer text-poe-gold-light">Edit prices in chaos · example defaults dated 2026-12-22</summary>
          <p className="my-2 text-poe-text-dim">Use your league prices. Essence and Harvest each use one shared price per attempt. Fossils add one resonator.</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(Object.keys(prices) as Price[]).map(key => (
              <label key={key}>{key}
                <input className="block w-full" type="number" step="any" min="0" value={inputs[key] ?? prices[key]}
                  onChange={e => setInputs({ ...inputs, [key]: e.target.value })} />
              </label>
            ))}
          </div>
        </details>
        <div aria-live="polite">
          {!validLevel ? "Enter an item level from 1 to 100." : locked ? "Raise the item level or remove the locked tier."
            : !costs ? "Enter a positive price for every currency." : !ids.length ? "Choose at least one affix."
            : !routes.length ? "These targets cannot roll together on this base." : (
              <>
                <p className="text-poe-gold-light mb-3">Cheapest estimate · {routes[0].name} · {format.format(routes[0].cost)} c</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-right">
                    <thead className="text-poe-text-dim"><tr>
                      <th className="text-left">Method</th><th>Hit rate</th><th>Avg. tries</th><th>Avg. chaos</th>
                    </tr></thead>
                    <tbody>{routes.map((r, i) => (
                      <tr key={r.name} className={`border-t border-poe-border ${i === 0 ? "text-poe-gold-light" : ""}`}>
                        <td className="text-left py-2">{r.name}</td>
                        <td className="pl-2">{format.format(100*r.p)}%</td>
                        <td className="pl-2">{format.format(r.attempts)}</td>
                        <td className="pl-2">{format.format(r.cost)}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
                <p className="mt-2 text-poe-text-dim">Only feasible rolls are listed. Magic results stop before a Regal Orb. Harvest uses approximate weights.</p>
              </>
            )}
        </div>
      </div>
    </section>
  );
}
