#!/usr/bin/env node
/**
 * Layout sweep in ONE Chrome: every route × viewport — horizontal overflow, and elements wider than the screen.
 *   node scripts/qa/overflow.mjs [baseUrl]      env: VIEWPORTS=390x844,1440x900  ROUTES=/,/contact
 */
import { openBrowser } from "./lib.mjs";

const base = process.argv[2] ?? "http://localhost:3200";
const routes = (process.env.ROUTES ?? "/,/work,/work/saas-animation-films,/services/saas-animation,/services/3d-animation,/services/interactive-websites,/services/video-editing,/about,/contact,/privacy,/does-not-exist").split(",");
const viewports = (process.env.VIEWPORTS ?? "320x568,375x812,390x844,430x932,768x1024,1024x768,1280x800,1440x900,1920x1080").split(",");

const b = await openBrowser();
let problems = 0;
try {
  for (const vp of viewports) {
    await b.viewport(vp);
    for (const r of routes) {
      await b.goto(base + r, 1800);
      const res = await b.ev(`(()=>{const W=document.documentElement.clientWidth;const over=document.documentElement.scrollWidth-W;const wide=[];for(const el of document.querySelectorAll('body *')){const cs=getComputedStyle(el);if(cs.position==='fixed'||el.closest('[aria-hidden="true"],svg,canvas,dialog'))continue;const rc=el.getBoundingClientRect();if(rc.width>0&&(rc.right>W+1||rc.left<-1)&&!el.closest('.overflow-hidden,[class*="overflow-x"],.overflow-clip,.svc-row,.wwd-wheel,.hero-stage')){wide.push((el.tagName+'.'+(el.className&&el.className.baseVal===undefined?String(el.className).split(' ').slice(0,2).join('.'):'')).slice(0,60)+' '+Math.round(rc.left)+'..'+Math.round(rc.right));if(wide.length>4)break}}return {over,wide}})()`);
      const ok = res.over <= 0 && res.wide.length === 0;
      if (!ok) problems++;
      console.log(`${ok ? "✓" : "✗"} ${vp.padEnd(10)} ${r.padEnd(34)} overflowX=${res.over}${res.wide.length ? " wide=" + JSON.stringify(res.wide) : ""}`);
    }
  }
} finally {
  await b.close();
}
console.log(problems ? `${problems} problem(s)` : "no problems");
process.exitCode = problems ? 1 : 0;
