#!/usr/bin/env node
/**
 * First-load cost as a phone on a slow network: bytes on the wire by type, when the page became usable, long
 * main-thread tasks and the biggest downloads.
 *   node scripts/qa/load.mjs <url> [secs]     env: NET=3g|4g|none (default 3g), CPU=4, TOP=10
 */
import { openBrowser, sleep } from "./lib.mjs";

const [, , url, secsArg = "20"] = process.argv;
const NET = process.env.NET ?? "3g";
const CPU = Number(process.env.CPU ?? 4);
const nets = { "3g": { latency: 400, down: (400 * 1024) / 8, up: (400 * 1024) / 8 }, "4g": { latency: 150, down: (1.6 * 1024 * 1024) / 8, up: (750 * 1024) / 8 } };

const b = await openBrowser();
const reqs = new Map();
let t0 = 0;
b.on((m) => {
  if (m.method === "Network.requestWillBeSent" && !t0) t0 = m.params.timestamp;
  if (m.method === "Network.responseReceived") reqs.set(m.params.requestId, { ...(reqs.get(m.params.requestId) ?? {}), url: m.params.response.url, type: m.params.type });
  if (m.method === "Network.loadingFinished") reqs.set(m.params.requestId, { ...(reqs.get(m.params.requestId) ?? {}), bytes: m.params.encodedDataLength, done: m.params.timestamp });
});
try {
  await b.send("Network.enable");
  await b.send("Network.setCacheDisabled", { cacheDisabled: true });
  await b.viewport("440x956");
  await b.send("Network.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Linux; Android 13; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36" });
  if (CPU > 1) await b.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  if (nets[NET]) await b.send("Network.emulateNetworkConditions", { offline: false, latency: nets[NET].latency, downloadThroughput: nets[NET].down, uploadThroughput: nets[NET].up });
  await b.send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__long=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__long.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:true})}catch{}" });
  await b.send("Page.navigate", { url });
  await sleep(Number(secsArg) * 1000);
  const r = await b.ev(`({fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),load:Math.round(performance.getEntriesByType('navigation')[0]?.loadEventEnd||0),long:window.__long})`);
  const list = [...reqs.values()].filter((x) => x.url && x.bytes !== undefined);
  const byType = {};
  for (const x of list) byType[x.type] = (byType[x.type] ?? 0) + x.bytes;
  console.log(`NET=${NET} CPU=${CPU}x  fcp=${r.fcp}ms load=${r.load || "not yet"}ms`);
  console.log("KB total", Math.round(list.reduce((a, x) => a + x.bytes, 0) / 1024), Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, Math.round(v / 1024)])));
  console.log(`long tasks: ${r.long.length} (${r.long.reduce((a, l) => a + l[1], 0)} ms)`);
  for (const x of list.sort((a, c) => c.bytes - a.bytes).slice(0, Number(process.env.TOP ?? 10))) console.log(String(Math.round(x.bytes / 1024)).padStart(5), "KB", ((x.done - t0) * 1000).toFixed(0).padStart(6), "ms", x.type.padEnd(10), x.url.replace(/^https?:\/\/[^/]+/, "").slice(0, 80));
} finally {
  await b.close();
}
