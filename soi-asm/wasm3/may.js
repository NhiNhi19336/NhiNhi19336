// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Danh sách máy và cách so. Biến MAY3 = nơi để máy (mặc định ~/w).
"use strict";
const cp = require("child_process"), fs = require("fs"), W = process.env.MAY3 || process.env.HOME + "/w", NODE = W + "/nc/bin/node", CH = __dirname + "/chay.js", RS = process.env.RS3 || W + "/rs/target/release/may3";
const nut = (co, env) => [NODE, ["--wasm-wide-arithmetic", ...co, CH], env], d8 = (k, co, lap = 1) => ({ d8: `${W}/d8-${k}/d8`, co: ["--wasm-wide-arithmetic", ...co], lap });
const jsc = env => [W + "/node_modules/@oven/bun-linux-x64/bin/bun", [CH], { BUN_JSC_useWasmMemory64: 1, BUN_JSC_useWasmMultiMemory: 1, BUN_JSC_useWasmWideArithmetic: 1, ...env }];
const MAY = {
  "v8-liftoff": nut(["--liftoff-only"]), "v8-opt": nut(["--no-liftoff"]), "v8-len-bac": nut(["--wasm-tiering-budget=1000", "--wasm-sync-tier-up"], { LAP: 20 }),
  "v8-gc": nut(["--stress-compaction", "--gc-interval=500", "--no-liftoff"]),
  "d8-dbg": d8("dbg", ["--no-liftoff", "--turboshaft-verify-reductions"]), "d8-dbg-bac": d8("dbg", ["--wasm-tiering-budget=1000", "--wasm-sync-tier-up", "--wasm-assert-types"], 12), "d8-dbg-gc": d8("dbg", ["--gc-interval=300", "--stress-scavenge=20", "--wasm-tiering-budget=1000", "--wasm-sync-tier-up"], 6),
  "wt-drc": [RS, ["opt-drc"]], "wt-null": [RS, ["none-null"]], "wt-copy": [RS, ["opt-copy"]], "wt-none-copy": [RS, ["none-copy"]], "wt-pulley": [RS, ["pulley-copy"]], "wt-hep": [RS, ["opt-copy-it"]],
  "jsc-thong-dich": jsc({ BUN_JSC_useJIT: 0 }), "jsc-bbq": jsc({ LAP: 12, BUN_JSC_useConcurrentJIT: 0, BUN_JSC_thresholdForBBQOptimizeAfterWarmUp: 5, BUN_JSC_useOMGJIT: 0 }), "jsc-omg": jsc({ LAP: 25, BUN_JSC_useConcurrentJIT: 0, BUN_JSC_thresholdForBBQOptimizeAfterWarmUp: 5, BUN_JSC_thresholdForOMGOptimizeAfterWarmUp: 20 }),
};
const nen = (muc, co = "") => ({ nen: [muc, co], roi: MAY["v8-liftoff"] });                               // Binaryen tối ưu rồi V8 chạy
Object.assign(MAY, { "bin-O3": nen("3"), "bin-Os-kin": nen("s", "kin"), "bin-gufa": nen("3", "kin,gufa-optimizing,type-refining,global-refining,signature-refining,cfp,gto,type-merging,heap2local"), "bin-ngau": nen("ngau") });
const MOC = [NODE, [CH], {}];                                                                               // bản B (@_x 2.0) chạy bằng V8; so.js --moc đổi máy khác để kiểm chính cái mốc
if (fs.existsSync(__dirname + "/may-them.js")) Object.assign(MAY, require("./may-them.js"));
// chạy một máy trên cả thư mục; chết giữa chừng thì ghi CHẾT rồi chạy tiếp từ tệp sau
async function chayNen(m, dir, giay) {
  const ra = fs.mkdtempSync(require("os").tmpdir() + "/nen-"), kq = {};
  await Promise.all([0, 1, 2, 3].map(async q => { for (let i = 0; i < 3000; i++) { const r = await new Promise(r => cp.execFile(NODE, [__dirname + "/nen.mjs", dir, ra, ...m.nen, q + "/4"], { timeout: giay * 1000, killSignal: "SIGKILL", maxBuffer: 1 << 26 }, e => r(e))); if (!r) break; } }));
  for (const f of fs.readdirSync(ra).filter(x => x.endsWith(".loi"))) kq[f.slice(0, -9)] = "CHẾT nén: " + fs.readFileSync(`${ra}/${f}`, "utf8").replace(/\s+/g, " ").replace(/\/home\/runner\/work\/binaryen.js\/binaryen.js\/binaryen\//, "");
  Object.assign(kq, await chay(m.roi, ra, giay)); fs.rmSync(ra, { recursive: true, force: true }); return kq;
}
function chay(m, dir, giay = 60) {
  if (m.nen) return chayNen(m, dir, giay);
  return new Promise(async xong => {
    const F = fs.readdirSync(dir).filter(x => x.endsWith(".wasm")).map(x => x.slice(0, -5)).sort(), kq = {}; let tu = 0;
    while (tu < F.length) {
      const [lenh, ds, env] = m.d8 ? [m.d8, [...m.co, CH, "--", dir, String(m.lap), ...F.slice(tu)], {}] : [m[0], [...m[1], dir, String(tu)], m[2] || {}];
      const r = await new Promise(r => cp.execFile(lenh, ds, { env: { ...process.env, ...Object.fromEntries(Object.entries(env).map(([k, v]) => [k, String(v)])) }, maxBuffer: 1 << 28, timeout: giay * 1000, killSignal: "SIGKILL" }, (e, o, x) => r({ e, o, x })));
      const D = r.o.split("\n").filter(Boolean); let n = 0; for (const l of D) { const i = l.indexOf(" "); if (i < 0) break; const t = l.slice(0, i); if (t !== F[tu + n]) break; const v = l.slice(i + 1).trim(); if (l === D[D.length - 1] && r.e && !r.o.endsWith("\n")) break; kq[t] = v; n++; }
      tu += n; if (tu < F.length) { const sig = r.e && (r.e.killed ? "HẾT GIỜ" : "CHẾT " + (r.e.signal || r.e.code)); kq[F[tu]] = `${sig || "CHẾT ?"} ${(r.x || "").split("\n").filter(x => /fatal|check|assert|panick|error|unreachable|sanit/i.test(x)).slice(0, 2).join(" ").slice(0, 300)}`; tu++; if (r.e && r.e.killed && tu < F.length && giay > 20) giay = 20; }
    }
    xong(kq);
  });
}
module.exports = { nen, MAY, MOC, chay };
