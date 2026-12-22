import type { Metadata } from "next";
import Breadcrumb from "@/components/Breadcrumb";
import CraftingSolver from "@/components/CraftingSolver";
import data from "@/lib/crafting.json";

const TITLE = "PoE Crafting Solver – Cheapest Way to Craft Items | poecalc";
const DESCRIPTION =
  "Choose a PoE 1 item base, item level and target affixes to find the cheapest crafting route by expected chaos cost. Compare odds and attempts at your own prices.";
const URL = "https://poecalc.tools/poe-crafting-solver";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  {
    q: "PoE Crafting Solver vs Craft of Exile",
    a: "Craft of Exile is a full crafting simulator for testing complex sequences. Use this calculator for a quick answer to “Which reroll costs the least on average?”",
  },
  {
    q: "Is this the PoE Crafting Solver at poecraftingsolver.com?",
    a: "No. That independent planner supports Path of Exile 2 and step-by-step crafts. This PoECalc tool compares single-step rerolls in Path of Exile 1.",
  },
  {
    q: "Why is my tier unavailable?",
    a: "Check the minimum item level shown beside the tier. Choosing one modifier also locks the other members of its group. A stronger tier does not count as an exact match.",
  },
  {
    q: "When can I use Alterations?",
    a: "A magic item has room for one prefix and one suffix. The estimate assumes a 50% chance of both, 25% prefix only and 25% suffix only. Augment an open target side only if every required roll on the occupied side succeeded.",
  },
  {
    q: "Why is there no Essence route?",
    a: "An Essence appears only when a Screaming, Shrieking or Deafening Essence guarantees the exact selected modifier on your base. Essence-exclusive tiers are outside this natural pool.",
  },
  {
    q: "Will I finish within the average number of tries?",
    a: "There is no guarantee. At a 1% hit rate the mean is 100 attempts, but about 37% of players would still miss after 100 independent rolls.",
  },
];

export default function CraftingPage() {
  return (
    <>
      <Breadcrumb items={[{ label: "PoE Crafting Solver" }]} />
      <div className="max-w-3xl mx-auto px-5 py-10">
        <h1 className="font-[family-name:var(--font-heading)] text-2xl md:text-3xl text-poe-gold tracking-wide mb-3">
          PoE Crafting Solver
        </h1>
        <p className="mb-5 text-poe-text-dim">Compare expected chaos costs for one to three exact affixes on a normal, uninfluenced base.</p>
        <CraftingSolver />

        <section className="poe-frame mt-6">
          <div className="poe-frame-header"><h2 className="text-poe-gold-light">How it works</h2></div>
          <div className="poe-frame-body text-sm text-poe-text-dim space-y-3 leading-relaxed">
            <p>Each roll draws by spawn weight and removes the whole modifier group. Rare gear rolls four, five or six affixes with chances of 8/12, 3/12 and 1/12, capped at three per side. For Crimson Jewels we assume equal chances of three or four, capped at two per side.</p>
            <p>An Essence fills one slot first. Each fossil multiplies its favoured tag by ten and blocks its opposing tag. Harvest is an approximation using ten times the weight for a selected target tag without simulating a guaranteed first roll.</p>
            <p>Divide one by the hit rate to get average attempts. Multiply by average currency spent per attempt. At 2% odds and 3 chaos per try, expect 50 tries costing 150 chaos. Base purchase, rarity changes and finishing crafts are excluded.</p>
            <h3 className="text-poe-text-bright">Data sources · {data.version}</h3>
            <p><a className="poe-link" href={data.source}>RePoE export</a> · base_items.json, mods.json spawn_weights, essences.json and fossils.json. Each category uses the named example’s tags. Tiers rank matching stat families by required level. Special bases, influence and crafted mods can change the result. Prices are editable examples.</p>
          </div>
        </section>

        <section className="poe-frame mt-6">
          <div className="poe-frame-header"><h2 className="text-poe-gold-light">Path of Exile 2</h2></div>
          <p className="poe-frame-body text-sm text-poe-text-dim">This solver covers PoE 1 only. In PoE 2 a Chaos Orb replaces a modifier, so repeated uses do not reroll the whole rare item. These odds do not apply.</p>
        </section>

        {/* FAQ */}
        <section className="poe-frame mt-6">
          <div className="poe-frame-header">
            <h2 className="font-[family-name:var(--font-heading)] text-poe-gold-light text-sm tracking-widest uppercase">
              Crafting FAQ
            </h2>
          </div>
          <div className="poe-frame-body space-y-5">
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-poe-text-bright text-[15px] mb-1">{f.q}</h3>
                <p className="text-sm text-poe-text-dim leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "WebApplication",
                name: "PoE Crafting Solver",
                url: URL,
                description: DESCRIPTION,
                applicationCategory: "GameApplication",
                operatingSystem: "Any",
                offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
              },
              {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: FAQ.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              },
            ]),
          }}
        />
      </div>
    </>
  );
}
