/**
 * Tiny Chrome DevTools helper for the QA scripts in this folder: one headless Chrome, one page, `send` for raw CDP
 * calls, `ev` to evaluate in the page, `shot` to save a JPEG. Run ONE of these scripts at a time (parallel headless
 * Chromes have crashed the machine before). Background shells throttle Chrome — run heavy checks in the foreground.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openBrowser() {
  const port = 9200 + Math.floor(Math.random() * 600);
  const profile = mkdtempSync(join(tmpdir(), "tes-qa-"));
  const proc = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "--no-first-run", "--enable-webgl", "--use-angle=metal", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required", "about:blank"], { stdio: "ignore" });
  let ws;
  for (let i = 0; i < 80 && !ws; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
    } catch {}
    if (!ws) await sleep(150);
  }
  if (!ws) throw new Error("Chrome did not start");
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) p.rej(new Error(m.error.message));
      else p.res(m.result);
    } else if (m.method) for (const l of listeners) l(m);
  });
  const send = (method, params = {}) => {
    const i = ++id;
    ws.send(JSON.stringify({ id: i, method, params }));
    return new Promise((res, rej) => pending.set(i, { res, rej }));
  };
  const ev = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const viewport = async (size) => {
    const [width, height] = size.split("x").map(Number);
    const mobile = width < 768;
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
    await send("Emulation.setTouchEmulationEnabled", mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
    return { width, height, mobile };
  };
  const shot = async (file, quality = 80) => {
    const s = await send("Page.captureScreenshot", { format: "jpeg", quality });
    writeFileSync(file, Buffer.from(s.data, "base64"));
  };
  const goto = async (url, settle = 3000) => {
    const loaded = new Promise((r) => {
      const l = (m) => m.method === "Page.loadEventFired" && (listeners.delete(l), r());
      listeners.add(l);
    });
    await send("Page.navigate", { url });
    await Promise.race([loaded, sleep(20000)]);
    await sleep(settle);
  };
  const close = async () => {
    try {
      ws.close();
    } catch {}
    proc.kill();
    await sleep(300);
    rmSync(profile, { recursive: true, force: true });
  };
  await send("Page.enable");
  await send("Runtime.enable");
  return { send, ev, viewport, shot, goto, close, on: (l) => listeners.add(l) };
}
