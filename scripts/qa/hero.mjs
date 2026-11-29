#!/usr/bin/env node
/**
 * Home hero check: one section per gesture (a hard wheel flick or a swipe moves exactly one), the action bar shows
 * each section's link, and "Skip intro" / "See the work" land on the work below the hero. Saves a frame per step.
 *   node scripts/qa/hero.mjs [baseUrl] [WxH] [outDir]
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { openBrowser, sleep } from "./lib.mjs";

const base = process.argv[2] ?? "http://localhost:3200";
const size = process.argv[3] ?? "1440x900";
const out = process.argv[4];
if (out) mkdirSync(out, { recursive: true });

const b = await openBrowser();
let failures = 0;
const check = (ok, msg) => {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${msg}`);
};
const state = () =>
  b.ev(`(()=>{const a=document.querySelector('.hero-actions');const vis=[...a.querySelectorAll('a')].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.textContent.replace(/\\s+/g,' ').trim());return {step:a.dataset.step,links:vis,y:Math.round(scrollY)}})()`);

// a hard flick: one gesture of many big wheel events (trackpad momentum looks like this)
const flick = async (w, h) => {
  for (let k = 0; k < 24; k++) {
    await b.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: w / 2, y: h / 2, deltaX: 0, deltaY: 120 });
    await sleep(14);
  }
};
const swipe = async (w, h) => {
  const x = w / 2;
  await b.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: h * 0.7 }] });
  for (let k = 1; k <= 6; k++) {
    await b.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: h * 0.7 - k * 60 }] });
    await sleep(16);
  }
  await b.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
};
const clickText = async (text) => {
  const c = await b.ev(`(()=>{const el=[...document.querySelectorAll('.hero-actions a')].find(x=>getComputedStyle(x).display!=='none'&&getComputedStyle(x).visibility!=='hidden'&&x.textContent.includes(${JSON.stringify(text)}));if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  if (!c) return false;
  await b.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c.x, y: c.y });
  await b.send("Input.dispatchMouseEvent", { type: "mousePressed", x: c.x, y: c.y, button: "left", clickCount: 1 });
  await b.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: c.x, y: c.y, button: "left", clickCount: 1 });
  return true;
};

try {
  const { width, height, mobile } = await b.viewport(size);
  await b.goto(base + "/", 6500); // the intro plays first
  let s = await state();
  check(s.step === "0" && s.links.some((l) => l.includes("Get a quote")), `step 1 shows "Get a quote" (${s.links.join(" | ")})`);
  if (out) await b.shot(join(out, "step-1.jpg"));
  for (let i = 2; i <= 6; i++) {
    if (mobile) await swipe(width, height);
    else await flick(width, height);
    await sleep(2100);
    s = await state();
    check(s.step === String(i - 1), `gesture ${i - 1} → step ${Number(s.step) + 1} (expected ${i}); links: ${s.links.join(" | ")}`);
    if (out) await b.shot(join(out, `step-${i}.jpg`));
  }
  if (!mobile) {
    // the fly-through, then the wheel kept spinning with no pause: the page must scroll on below the hero
    for (let k = 0; k < 90; k++) {
      await b.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: width / 2, y: height / 2, deltaX: 0, deltaY: 100 });
      await sleep(60);
    }
    await sleep(800);
    const r = await b.ev(`(()=>{const t=document.querySelector('.hero-track');return {y:Math.round(scrollY),landing:t.offsetTop+t.offsetHeight}})()`);
    check(r.y > r.landing + 300, `a wheel kept spinning past the last step scrolls on below the hero (${r.y - r.landing}px past it)`);
  }

  // the way out: "See the work" on the first step; on laptops also "Skip intro" from a middle step
  const landed = async (label) => {
    await sleep(3200);
    const land = await b.ev(`(()=>{const w=document.getElementById('work').getBoundingClientRect();const t=document.querySelector('.hero-track');return {workTop:Math.round(w.top),pastHero:Math.round(scrollY)>=t.offsetTop+t.offsetHeight-innerHeight-4}})()`);
    check(land.pastHero && land.workTop < height && land.workTop > -height, `"${label}" lands past the hero with the work in view (work top ${land.workTop}px)`);
  };
  await b.goto(base + "/", 6500);
  check(await clickText("See the work"), `"See the work" is clickable on step 1`);
  await landed("See the work");
  if (out) await b.shot(join(out, "after-skip.jpg"));
  if (!mobile) {
    await b.goto(base + "/", 6500);
    await flick(width, height);
    await sleep(2100);
    check(await clickText("Skip intro"), `"Skip intro" is clickable on step 2`);
    await landed("Skip intro");
  }
} finally {
  await b.close();
}
console.log(failures ? `${failures} failure(s)` : "all good");
process.exitCode = failures ? 1 : 0;
