// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Soi chéo trình ghép và trình đọc ngược.   node soi.js <arm64|riscv64|x86> <hạt> <số vòng> [cỡ vòng] [--goc: tên lệnh gốc, không rút gọn] [--quet: đi hết các dạng đã gặp]; GIO=45: hết giây thì dừng
// Mỗi vòng: sinh mã máy (đảo bit từ kho dạng đã gặp), từng máy đọc ra chữ, máy khác ghép chữ đó lại, rồi so.
//   NGHĨA: ghép lại ra mã khác mà có máy đọc thấy khác. TỪ CHỐI: chữ của máy này, máy kia không ghép. ĐỌC: máy này đọc được, máy kia không. DÀI: độ dài khác nhau.
"use strict";
const fs = require("fs"), { CHIP, doc, ghep } = require("./cong-cu.js");
const rng = s => () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const ten = t => { const w = t.split(" "); return /^(lock|rep\w*|data16|addr32|\{.*\}|cs|ds|es|fs|gs|ss|rex\S*|xacquire|xrelease|notrack|bnd)$/.test(w[0]) && w[1] ? w[0] + " " + w[1] : w[0]; };
const dang = t => ten(t) + " " + t.slice(ten(t).length).replace(/0x[0-9a-f]+|\d+/g, "N").replace(/\b(zero|ra|sp|gp|tp|fp|f?[ast]N)\b/g, "R").replace(/\b(r[a-ds][xip]|e[a-ds][xip]|[a-d][lhx]|[sd]i|r[NdwbA-Z]+)\b/g, "R");
const BO = /^movprfx/;   // LLVM xét cả lệnh đứng sau movprfx nên ghép riêng lẻ không được
// bỏ phần chỉ nói về cách mã hóa, không đổi nghĩa
const chuan = t => t.replace(/^[c-es]s (?=\S)|%?[c-es]s:/g, "").replace(/\brex2?(\.\w+)? |\{(evex|vex|vex3|rex2|load|store|disp32|disp8)( 0x\w+)?\} ?/g, "").replace(/^((?:\S+ )*?\w+)\.(s|d8|d32)\b/, "$1").replace(/\*1\)|,1\)/g, ")").replace(/^(c\.ntl)/, "ntl").trim();
const bang = (a, b) => (a === null) === (b === null) && (!a || a.t === b.t || chuan(a.t) === chuan(b.t));
// kho gom theo tên lệnh để lệnh hiếm cũng được gọi đều; dạng nằm ở khóa: "gnu" hoặc "llvm" + tên + toán hạng
const loaiTH = t => t.replace(/, /g, ",").replace(/ \{/g, "{").replace(/\*?[-$\w%:]*\([^()]*\)/g, "M").replace(/%[er]?iz/g, "R").replace(/-/g, "").replace(/%R\w*/g, "%R").replace(/\{sae\}|\{r.-sae\}/g, "{r}").replace(/0x|#/g, "");
// quét: mỗi (tên lệnh, kiểu toán hạng) đã gặp lấy k mẫu, không bốc thăm nên lệnh hiếm không bị sót
function quet(co0, k, R) { const M = new Map(); for (const [d, h] of Object.entries(co0)) { const t = d.replace(/^(gnu|llvm)/, ""), l = ten(t) + loaiTH(t.slice(ten(t).length)); if (!M.has(l)) M.set(l, []); M.get(l).push(h); } const ra = []; for (const v of M.values()) for (let i = 0; i < Math.min(k, v.length); i++) ra.push(v[Math.floor(R() * v.length)]); return ra; }
function gomTen(co0) { const M = new Map(), kho = []; for (const [d, h] of Object.entries(co0)) { const b = Buffer.from(h, "hex"), t = ten(d.replace(/^(gnu|llvm)/, "")); kho.push(b); if (!M.has(t)) M.set(t, []); M.get(t).push(b); } kho.T = M.size ? [...M.values()] : null; return kho; }
function sinh(chip, R, kho, n) {
  const T = kho.T, o = CHIP[chip].o, dem = Buffer.from(CHIP[chip].dem, "hex"), b = Buffer.alloc(o * n), N = k => Math.floor(R() * k);
  for (let i = 0; i < n; i++) {
    const c = b.subarray(i * o, i * o + o);
    if (kho.length && R() < 0.85) { { const q = T && R() < 0.75 ? T[N(T.length)] : null; (q ? q[N(q.length)] : kho[R() < 0.5 ? N(kho.length) : kho.length - 1 - N(Math.min(kho.length, 2000))]).copy(c); } for (let k = N(4); k--;) { const w = N(chip === "x86" ? 56 : 32); c[w >> 3] ^= 1 << (w & 7); } if (R() < 0.1) c[N(chip === "x86" ? 7 : 4)] = N(256); }
    else for (let j = 0; j < (chip === "x86" ? 11 : o); j++) c[j] = N(256);
    if (chip === "arm64" && (c[3] & 0x9f) === 0x90) c[3] ^= 0x80;                                  // adrp cần nhãn, bỏ qua
    if (chip === "x86" && R() < 0.75) {                                                             // khung mới: VEX, EVEX (gồm APX), REX2, XOP
      const k = R(), p = k < 0.55 ? [0x62, N(256) & 0xf7 | (R() < 0.3 ? 4 : 0), N(256) | 4, N(256)] : k < 0.8 ? [0xc4, N(256) & 0xe0 | [1, 1, 2, 2, 3, 3, 5, 7][N(8)], N(256)] : k < 0.97 ? [0xd5, N(256)] : [0x8f, N(256) & 0xe0 | 8 + N(3), N(256)];
      if (R() < 0.6 && !(kho.length && [0x62, 0xc4, 0xd5].includes(c[0]))) { p.forEach((x, j) => { c[j] = x; }); if (R() < 0.5) c[p.length + 1] |= 0xc0; }
    } else if (chip === "x86") { let j = 0; const tt = x => [0x66, 0x67, 0xf2, 0xf3, 0x2e, 0x36, 0x3e, 0x26, 0x64, 0x65, 0xf0].includes(x); while (tt(c[j]) && j < 4) j++; if (j > 1) { c.copy(c, 0, j - 1, 11); } if (R() < 0.8 && (c[0] & 0xf0) === 0x40) c[0] = 0x48; }
    if (chip === "x86") { for (let j = 11; j < 16; j++) c[j] = 0x90; }
    if (chip === "riscv64" && (c[0] & 3) !== 3) { c[2] = 1; c[3] = 0; }
  }
  return b;
}
async function vong(chip, code, mo = {}) {
  const may = chip === "x86" ? ["gnu", "llvm", "cs", "xed"] : ["gnu", "llvm", "cs"], o = CHIP[chip].o, n = code.length / o, D = {}, lech = [], cat = i => code.subarray(i * o, i * o + o);
  await Promise.all(may.map(async m => { D[m] = await doc(m, chip, code, mo[m]); }));
  const bao = (l, k, i, x) => lech.push({ loai: l, may: k, ma: cat(i).toString("hex"), ...x });
  for (let i = 0; i < n; i++) for (const [a, b] of [["gnu", "llvm"], ["gnu", "cs"], ["llvm", "cs"], ["gnu", "xed"], ["llvm", "xed"]].slice(0, chip === "x86" ? 5 : 3)) {
    const x = D[a][i], y = D[b][i]; if (!x && !y) continue;
    if (!x || !y) bao("ĐỌC", x ? `${a} đọc, ${b} không` : `${b} đọc, ${a} không`, i, { chu: (x || y).t }); else if (x.n !== y.n && Math.min(x.n, y.n) > 0) bao("DÀI", `${a}/${b}`, i, { chu: x.t + " | " + y.t });
  }
  await Promise.all([["gnu", "gnu"], ["gnu", "llvm"], ["llvm", "gnu"], ["llvm", "llvm"], ["cs", "llvm"]].map(async ([a, b]) => {
    const G = await ghep(b, chip, D[a].map(x => x && !BO.test(x.t) ? x.t : null), D[a].map(x => x && x.n)), I = [];
    for (let i = 0; i < n; i++) if (D[a][i] && !BO.test(D[a][i].t)) { if (typeof G[i] === "string") bao("TỪ CHỐI", `${a} đọc, ${b} ghép`, i, { chu: D[a][i].t, loi: G[i].slice(0, 90) }); else if (!G[i].subarray(0, D[a][i].n).equals(cat(i).subarray(0, D[a][i].n)) || (chip === "x86" && G[i][D[a][i].n] !== 0x90)) I.push(i); }
    if (!I.length) return; const c2 = Buffer.concat(I.map(i => G[i])), E = {};
    await Promise.all(may.map(async m => { E[m] = await doc(m, chip, c2, mo[m]); }));
    I.forEach((i, j) => { const kh = may.filter(m => !bang(D[m][i], E[m][j]) && D[m][i]); if (kh.length) bao("NGHĨA", `${a} đọc, ${b} ghép`, i, { ra: G[i].toString("hex"), khac: kh.join(","), chu: D[a][i].t, sau: kh.map(m => `${m}: ${D[m][i].t} -> ${E[m][j] ? E[m][j].t : "?"}`).join(" ; ") }); });
  }));
  return { D, lech };
}
// x86 có nhiều cách mã hóa một lệnh: cho mỗi trình ghép viết lại theo cách của nó trước rồi mới so, để tiền tố thừa khỏi gây nhiễu
async function chuanX86(code) {
  const ra = [], o = 16;
  await Promise.all(["gnu", "llvm"].map(async m => { const D = await doc(m, "x86", code), S = D.map(x => x && !/^(rex|\{rex2|[c-gs]s |data16|addr32|rep|lock)|bad/.test(x.t) ? x.t : null), G = await ghep(m, "x86", S); G.forEach((b, i) => { if (typeof b !== "string" && S[i]) ra.push(b); }); }));
  const T = new Map(ra.map(b => [b.toString("hex"), b])); return Buffer.concat([...T.values()].sort(Buffer.compare));
}
module.exports = { quet, gomTen, chuanX86, chuan, sinh, vong, rng, ten, dang };
if (require.main === module) (async () => {
  const [chip, hat, sv, co = "20000"] = process.argv.slice(2).filter(x => x[0] !== "-"), GIO = +(process.env.GIO || 45) * 1000, R = rng(+hat * 7919 + 1), G = {}, t0 = Date.now(), GOC = process.argv.includes("--goc");
  const mo = GOC ? (chip === "x86" ? {} : { gnu: ["-M", "no-aliases"], llvm: ["-M", "no-aliases"] }) : {}, K = `${process.env.HOME}/a/kho-${chip}.json`;
  const co0 = fs.existsSync(K) ? JSON.parse(fs.readFileSync(K)) : {}, thay = new Set(Object.keys(co0)), kho = gomTen(co0), Q = process.argv.includes("--quet") ? quet(co0, 2, R) : null; let tong = 0;
  for (let v = 0; v < +sv && Date.now() - t0 < GIO; v++) {
    let c; if (Q) { if (!Q.length) break; c = Buffer.concat(Q.splice(0, +co).map(h => Buffer.from(h, "hex"))); } else c = sinh(chip, R, kho, +co); if (chip === "x86") c = await chuanX86(c); const o = CHIP[chip].o, { D, lech } = await vong(chip, c, mo);
    for (let i = 0; i < c.length / o; i++) { let m = 0; for (const k of ["gnu", "llvm"]) if (D[k][i]) { m = 1; const d = k + dang(D[k][i].t); if (!thay.has(d)) { thay.add(d); const b = Buffer.from(c.subarray(i * o, i * o + o)); kho.push(b); co0[d] = b.toString("hex"); } } tong += m; }
    for (const l of lech) { const k = `${l.loai} | ${l.may}${l.khac ? " (" + l.khac + ")" : ""} | ${ten(l.chu)}`; const g = (G[k] ||= { n: 0, vd: [] }); g.n++; if (g.vd.length < 4) g.vd.push(l); }
  }
  if (!process.env.DUOI) fs.writeFileSync(K, JSON.stringify(co0)); const ra = `${process.env.HOME}/a/lech-${chip}-${hat}${GOC ? "-goc" : ""}${process.env.DUOI || ""}.json`; fs.writeFileSync(ra, JSON.stringify(G));
  const T = {}; for (const [k, g] of Object.entries(G)) { const q = k.split(" | ").slice(0, 2).join(" | "); (T[q] ||= [0, 0])[0]++; T[q][1] += g.n; }
  console.log(`${chip}: ${tong} lệnh đọc được, ${thay.size} dạng, ${((Date.now() - t0) / 1000).toFixed(0)} s`); for (const [k, v] of Object.entries(T).sort()) console.log(`  ${k}: ${v[0]} tên lệnh, ${v[1]} lần`);
})();
