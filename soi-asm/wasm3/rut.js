// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Rút nhỏ một bài lệch.   node rut.js <hạt> <máy> [bỏ tính năng]     ghi ~/g/rut-<hạt>-<máy>/{a.wasm,b.wasm,b.lenh,day.json}
"use strict";
const fs = require("fs"), os = require("os"), { lam, dayNgau } = require("./sinh.js"), { MAY, MOC, chay } = require("./may.js");
const [hat, ten, bo = "", tep] = process.argv.slice(2), BO = bo.split(",").filter(Boolean), M = MAY[ten], T = fs.mkdtempSync(os.tmpdir() + "/rut-"), GIO = Date.now() + 1000 * +(process.env.GIO || 100);
const loai = (a, b) => /^HET|LOI/.test(b) ? null : a === b ? null : /^LOI/.test(a) ? "LOI " + a.replace(/#\d+|@\+\d+|\d+/g, "").slice(0, 60) : /^(CHẾT|HẾT)/.test(a) ? a.replace(/\d+/g, "").slice(0, 40) : "SỐ";
async function thu(ds) {
  const d = fs.mkdtempSync(T + "/x"); fs.mkdirSync(d + "/a"); fs.mkdirSync(d + "/b"); const R = ds.map((day, i) => { try { const r = lam(day, BO), k = String(i).padStart(4, "0"); fs.writeFileSync(`${d}/a/${k}.wasm`, r.A); fs.writeFileSync(`${d}/b/${k}.wasm`, r.B); return { r, k }; } catch { return null; } });
  const [a, b] = await Promise.all([chay(M, d + "/a", 20), chay(MOC, d + "/b", 20)]); fs.rmSync(d, { recursive: true }); return R.map(x => x && a[x.k] !== undefined && b[x.k] !== undefined ? { ...x, l: loai(a[x.k], b[x.k]), a: a[x.k], b: b[x.k] } : null);
}
(async () => {
  let day = tep ? JSON.parse(fs.readFileSync(tep)) : dayNgau(+hat), [g] = await thu([day]); if (!g || !g.l) return console.log("không lệch:", g && g.a, "|", g && g.b); const L = g.l; day = day.slice(0, g.r.S.vt); console.log(L, day.length, g.r.A.length); const nho = g => g.r.A.length * 1e6 + g.r.S.vt;
  for (let doi = true; doi && Date.now() < GIO;) {
    doi = false;
    for (let n = Math.max(1, day.length >> 1); n >= 1 && Date.now() < GIO; n = n > 1 ? n >> 1 : 0) for (const kieu of ["cắt", "không", "giảm"]) {
      if (kieu === "giảm" && n > 1) continue;
      for (let i = 0; i < day.length && Date.now() < GIO;) {
        const c = [], at = []; for (; i < day.length && c.length < 48; i += n) { let x; if (kieu === "cắt") x = [...day.slice(0, i), ...day.slice(i + n)]; else { const doan = day.slice(i, i + n); if (doan.every(v => v === 0)) continue; x = [...day.slice(0, i), ...doan.map(v => kieu === "không" ? 0 : v > 64 ? v % 60 : v >> 1), ...day.slice(i + n)]; } c.push(x); at.push(i); }
        if (!c.length) break; const r = await thu(c), j = r.findIndex(x => x && x.l === L && nho(x) < nho(g)); if (j >= 0) { g = r[j]; day = c[j].slice(0, g.r.S.vt); doi = true; i = at[j]; }
      }
    }
  }
  const ra = `${os.homedir()}/g/rut-${hat}-${ten}`; fs.mkdirSync(ra, { recursive: true }); fs.writeFileSync(ra + "/a.wasm", g.r.A); fs.writeFileSync(ra + "/b.wasm", g.r.B); fs.writeFileSync(ra + "/b.lenh", g.r.chu); fs.writeFileSync(ra + "/day.json", JSON.stringify(day)); console.log(`${ra}: ${g.r.A.length} byte, dãy ${day.length}\n  máy: ${g.a}\n  mốc: ${g.b}`); fs.rmSync(T, { recursive: true, force: true });
})();
