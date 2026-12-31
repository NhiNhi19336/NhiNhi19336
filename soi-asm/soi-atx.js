// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// @_x làm mốc: mã máy lấy từ bảng số của chip/ (repo @_x), rồi bắt mọi trình đọc và trình ghép nói đúng như vậy.
//   node soi-atx.js <x86|arm64>        ATX = thư mục clone neutral-assembly
"use strict";
const { doc, ghep } = require("./cong-cu.js"), { chuan } = require("./soi.js"), ATX = process.env.ATX || require("os").homedir() + "/neutral-assembly", K = require(ATX + "/chip/kiem.js"), G = require(ATX + "/chip/ghep.js");
const xep = t => chuan(t.replace(/\b0x0(?=\()/g, "")).split(/[ ,]+/).sort().join(" ");
const op = (l, t) => { const m = /^\[(\d+)(?:\+(\d+)\*(\d+))?(?:([+-])(\d+))?\]$/.exec(t); return m ? { m: +m[1], d: m[5] ? +m[5] * (m[4] === "-" ? -1 : 1) : 0, ...(m[2] === undefined ? {} : { i: +m[2], s: +m[3] }) } : /^(r|x|rm|xm)$/.test(l) ? { r: +t } : l === "i64" ? t : +t; };
(async () => {
  const chip = process.argv[2], ten = chip === "x86" ? "x86-64" : chip, C = G.CHIP[ten], o = chip === "x86" ? 16 : 4, may = chip === "x86" ? ["gnu", "llvm", "xed"] : ["gnu", "llvm", "cs"], bai = [], lech = {}; let so = 0;
  for (const d of K.sinhBai(ten)) { const L = C.toanHang(d.e); if (L.includes("nhan")) continue; try { const b = Buffer.alloc(o, 0x90); Buffer.from(G.ghep(C, `${d.e.so} ${d.ops.join(" ")}\n`).ma).copy(b); const q = d.ops.map((t, k) => op(L[k], t)); bai.push({ so: d.e.so, b, chu: chip === "x86" ? C.att(d.e, q) : C.asm(d.e, q) }); } catch { /* bảng từ chối dòng này */ } }
  const m0 = Buffer.concat(bai.map(x => x.b)), D = {}; for (const q of may) D[q] = await doc(q, chip, m0);
  const bao = (k, v) => { (lech[k] ||= []).push(v); };
  for (const q of may) D[q].forEach((x, i) => { if (!x) bao(`${q} không đọc được`, bai[i].so + " " + bai[i].b.toString("hex") + " " + bai[i].chu); });
  for (const [tu, S] of [["@_x", bai.map(x => x.chu)], ...may.filter(q => q !== "xed").map(q => [q, D[q].map(x => x && x.t.replace(/^(\S+)\.s\b/, "{load} $1"))])]) for (const g of ["gnu", "llvm"]) {
    const R = await ghep(g, chip, S), I = []; S.forEach((t, i) => { if (!t) return; so++; if (typeof R[i] === "string") { if (!/\{load\}|\{store\}/.test(t)) bao(`${g} không ghép chữ của ${tu}`, bai[i].so + " " + t + ": " + R[i]); } else if (!R[i].equals(bai[i].b)) I.push(i); });
    if (I.length) { const c = Buffer.concat(I.map(i => R[i])); for (const q of may) (await doc(q, chip, c)).forEach((x, j) => { const a = D[q][I[j]]; if (!x || !a || xep(x.t) !== xep(a.t)) bao(`${g} ghép chữ của ${tu} ra nghĩa khác (${q})`, `${bai[I[j]].so} ${bai[I[j]].b.toString("hex")} -> ${R[I[j]].toString("hex")} | ${S[I[j]]} | ${a && a.t} -> ${x && x.t}`); }); }
  }
  console.log(`${chip}: ${new Set(bai.map(x => x.so)).size} dạng, ${bai.length} lệnh, ${so} lượt ghép lại`); for (const [k, v] of Object.entries(lech)) console.log(`  ${v.length} ${k}: ${v.slice(0, 3).join("\n      ")}`);
})();
