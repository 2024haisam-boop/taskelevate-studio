#!/usr/bin/env node
/**
 * Quote form check (compact form on a service page, full form on /contact): empty submit shows errors; a filled
 * brief is posted to FormSubmit with every field. The request is intercepted in the browser and answered here —
 * nothing ever reaches formsubmit.co (or WhatsApp: window.open is stubbed). Three answers are played: delivered,
 * held until the form is activated (FormSubmit's first use) and a failure, which must not look like success.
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
// FormSubmit stand-in: every request to formsubmit.co is paused in the browser and answered with `reply`
let reply = { status: 200, body: { success: "true", message: "The form was submitted successfully." } };
const posted = [];
b.on(async (m) => {
  if (m.method !== "Fetch.requestPaused") return;
  const { requestId, request } = m.params;
  posted.push({ url: request.url, method: request.method, body: request.postData ?? "" });
  await b.send("Fetch.fulfillRequest", {
    requestId,
    responseCode: reply.status,
    responseHeaders: [
      { name: "Content-Type", value: "application/json" },
      { name: "Access-Control-Allow-Origin", value: "*" },
    ],
    body: Buffer.from(JSON.stringify(reply.body)).toString("base64"),
  });
});
const type = async (label, text) => {
  const ok = await click(`[...document.querySelectorAll('form label')].find(l=>l.textContent.trim().startsWith(${JSON.stringify(label)}))?.control`);
  if (ok) await b.send("Input.insertText", { text });
  return ok;
};

async function run(path, full, expect) {
  await b.goto(base + path, 1000);
  // wait for the form's script (hydration) — on a slow link the HTML is up long before it
  for (let i = 0; i < 60 && !(await b.ev(`Object.keys(document.querySelector('form button[type=submit]')??{}).some(k=>k.startsWith('__react'))`)); i++) await sleep(250);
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
  const before = posted.length;
  await click(`document.querySelector('form button[type=submit]')`);
  await sleep(1500);
  const res = await b.ev(`(()=>{const st=document.querySelector('[role=status]');const al=document.querySelector('form [role=alert]');return {status:st?.querySelector('h2')?.textContent.trim()??null,alert:al?.textContent.trim()??null,opened:window.__opened[0]??null}})()`);
  const req = posted[before];
  check(Boolean(req), `${path}: the brief was posted (${req ? req.method + " " + req.url : "no request"})`);
  if (req) {
    const f = Object.fromEntries(new URLSearchParams(req.body));
    const want = { service: full ? "3D Product Animation" : "SaaS Animation", name: "Test Person", email: "test@example.com", whatsapp: "+44 20 7946 0000", _replyto: "test@example.com" };
    const missing = Object.entries(want).filter(([k, v]) => f[k] !== v).map(([k]) => k);
    check(req.url.endsWith("/ajax/taskelevate@gmail.com") && missing.length === 0 && f.message?.includes("30-second launch film") && f._subject?.startsWith("New inquiry"), `${path}: every field is in it, to taskelevate@gmail.com${missing.length ? " (missing " + missing.join(", ") + ")" : ""}`);
  }
  if (expect === "ok") check(Boolean(res.status), `${path}: confirmation "${res.status}"`);
  else {
    // never "on its way": either an honest error, or (WhatsApp configured) the brief handed to WhatsApp, pre-filled
    const text = decodeURIComponent((res.opened ?? "").split("text=")[1] ?? "");
    const handed = Boolean(res.status?.startsWith("Your brief is ready") && res.opened?.startsWith("https://wa.me/") && text.includes("Test Person") && text.includes("30-second launch film"));
    check(!res.status?.includes("on its way") && (handed || (!res.status && Boolean(res.alert))), `${path}: a failed send isn't shown as sent — ${handed ? `handed to WhatsApp with the brief (${res.opened.slice(0, 32)}…)` : `"${(res.alert ?? res.status ?? "").slice(0, 60)}"`}`);
  }
}

try {
  await b.viewport(size);
  await b.send("Fetch.enable", { patterns: [{ urlPattern: "*formsubmit.co*", requestStage: "Request" }] });
  reply = { status: 200, body: { success: "false", message: "This form needs Activation. We've sent you an email containing an 'Activate Form' link." } };
  await run("/services/saas-animation", false, "ok");
  reply = { status: 200, body: { success: "true", message: "The form was submitted successfully." } };
  await run("/contact", true, "ok");
  reply = { status: 500, body: { success: "false", message: "Server error" } };
  await run("/contact", true, "fail");
} finally {
  await b.close();
}
console.log(failures ? `${failures} failure(s)` : "all good");
process.exitCode = failures ? 1 : 0;
