#!/usr/bin/env node
/**
 * Quote form check (compact form on a service page, full form on /contact): empty submit shows errors; a filled
 * brief either sends (email delivery configured) or is handed to WhatsApp / the mail app with everything pre-filled.
 * window.open is stubbed — nothing is ever sent to WhatsApp.
 *   node scripts/qa/form.mjs [baseUrl] [WxH]
 */
import { openBrowser, sleep } from "./lib.mjs";

const base = process.argv[2] ?? "http://localhost:3200";
const size = process.argv[3] ?? "1440x900";
const b = await openBrowser();
let failures = 0;
const check = (ok, msg) => {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${msg}`);
};
const click = async (expr) => {
  // the site scrolls smoothly: bring it into view, let the scroll finish, then measure
  const found = await b.ev(`(()=>{const el=${expr};if(!el)return false;el.scrollIntoView({block:'center',behavior:'instant'});return true})()`);
  if (!found) return false;
  await sleep(350);
  const c = await b.ev(`(()=>{const r=(${expr}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await b.send("Input.dispatchMouseEvent", { type, x: c.x, y: c.y, button: "left", clickCount: 1 });
  return true;
};
const type = async (label, text) => {
  const ok = await click(`[...document.querySelectorAll('form label')].find(l=>l.textContent.trim().startsWith(${JSON.stringify(label)}))?.control`);
  if (ok) await b.send("Input.insertText", { text });
  return ok;
};

async function run(path, full) {
  await b.goto(base + path, 2500);
  await b.ev(`(window.__opened=[], window.open=(u)=>{window.__opened.push(u);return null}, 1)`);
  const button = await b.ev(`document.querySelector('form button[type=submit]')?.textContent.trim()`);
  console.log(`  ${path}: submit button says "${button}"`);
  await click(`document.querySelector('form button[type=submit]')`);
  await sleep(500);
  const errs = await b.ev(`[...document.querySelectorAll('form [aria-live]')].map(e=>e.textContent.trim()).filter(Boolean)`);
  check(errs.length >= 3, `${path}: empty submit shows ${errs.length} errors (${errs.slice(0, 3).join(" / ")})`);

  await type("Name", "Test Person");
  await type("Email", "test@example.com");
  await type("WhatsApp", "+44 20 7946 0000");
  if (full) await click(`[...document.querySelectorAll('fieldset label span')].find(s=>s.textContent.trim()==='3D Product Animation')`);
  await type("About your project", "A 30-second launch film for our new product, needed next month.");
  await click(`document.querySelector('form button[type=submit]')`);
  await sleep(1500);
  const res = await b.ev(`(()=>{const st=document.querySelector('[role=status]');const a=st&&[...st.querySelectorAll('a')].find(x=>/wa\\.me|mailto:/.test(x.href));return {status:st?.querySelector('h2')?.textContent.trim()??null,opened:window.__opened[0]??null,href:a?.href??null}})()`);
  if (!res.status) return check(false, `${path}: no confirmation after a valid submit`);
  check(true, `${path}: confirmation "${res.status}"`);
  const href = res.opened ?? res.href;
  if (href) {
    const text = decodeURIComponent(href.split("text=")[1] ?? href.split("body=")[1] ?? "");
    const want = [full ? "3D Product Animation" : "SaaS Animation", "Test Person", "test@example.com", "+44 20 7946 0000", "30-second launch film"];
    check(want.every((w) => text.includes(w)), `${path}: hand-off link carries the whole brief (${href.slice(0, 40)}…)`);
    check(res.opened !== null, `${path}: WhatsApp opened straight from the click`);
  }
}

try {
  await b.viewport(size);
  await run("/services/saas-animation", false);
  await run("/contact", true);
} finally {
  await b.close();
}
console.log(failures ? `${failures} failure(s)` : "all good");
process.exitCode = failures ? 1 : 0;
