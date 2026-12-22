import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(".next/server/app/" + path, "utf8");
const html = read("poe-crafting-solver.html");
const title = html.match(/<title>(.*?)<\/title>/)?.[1];
assert.ok(title?.startsWith("PoE Crafting Solver") && title.length <= 60);
assert.equal(html.match(/<h1\b/g)?.length, 1);
assert.match(html, /<h1[^>]*>PoE Crafting Solver<\/h1>/);
assert.match(html, /rel="canonical" href="https:\/\/poecalc.tools\/poe-crafting-solver"/);
assert.match(html, /Cheapest estimate/);
assert.match(read("sitemap.xml.body"), /<loc>https:\/\/poecalc.tools\/poe-crafting-solver<\/loc>/);
const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
  .flatMap(match => JSON.parse(match[1]));
for (const type of ["BreadcrumbList", "WebApplication", "FAQPage"]) {
  assert.ok(schemas.some(s => s["@type"] === type), type);
}
const questions = schemas.find(s => s["@type"] === "FAQPage").mainEntity;
assert.ok(questions.length >= 5);
for (const question of questions) assert.ok(html.includes(">" + question.name + "</h3>"));
console.log("Crafting HTML, canonical, sitemap, default result and JSON-LD verified,", questions.length, "FAQs");
