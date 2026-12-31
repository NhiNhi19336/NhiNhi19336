// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Soi NASM và ndisasm.   node soi-nasm.js <hạt> <số vòng> [--quet]
//   A: LLVM đọc ra chữ Intel -> NASM ghép -> XED và LLVM đọc lại.   B: ndisasm đọc -> NASM ghép -> XED so.
"use strict";
const fs = require("fs"), { doc, ghepNasm, docNdisasm } = require("./cong-cu.js"), { quet, gomTen, sinh, rng, chuanX86, chuan, ten } = require("./soi.js");
const doi = t => /\brip\b|\[(\w+:)?[12]\*|^(j\w+|call|loop\w*|xbegin)\b/.test(t) ? null : t.replace(/\b(xmm|ymm|zmm)word ptr/g, (_, x) => ({ xmm: "oword", ymm: "yword", zmm: "zword" })[x]).replace(/\btbyte ptr|\bxword ptr/g, "tword").replace(/\bfword ptr/g, "fword").replace(/\bmmword ptr/g, "qword").replace(/ ptr\b/g, "").replace(/\b([c-gs]s):\[/g, "[$1:").replace(/\bst\((\d)\)/g, "st$1").replace(/\b[er]iz\b/g, m => m[0] + "NONE");
const xep = t => chuan(t).split(/[ ,]+/).sort().join(" ");
module.exports = { doi };
if (require.main === module) (async () => {
  const [hat, sv] = process.argv.slice(2), R = rng(+hat * 7919 + 1), K = JSON.parse(fs.readFileSync(process.env.HOME + "/a/kho-x86.json")), kho = gomTen(K), G = {}, Q = process.argv.includes("--quet") ? quet(K, 2, R) : null; let tong = 0, dat = 0;
  const bao = (k, v) => { const g = (G[k] ||= { n: 0, vd: [] }); g.n++; if (g.vd.length < 5) g.vd.push(v); };
  for (let v = 0; v < +sv && !(Q && !Q.length); v++) {
    const c = await chuanX86(Q ? Buffer.concat(Q.splice(0, 20000).map(h => Buffer.from(h, "hex"))) : sinh("x86", R, kho, 20000)), n = c.length / 16, [L, X, V, N] = await Promise.all([doc("llvm", "x86", c, ["--x86-asm-syntax=intel"]), doc("xed", "x86", c), doc("llvm", "x86", c), docNdisasm(c)]);
    for (const [huong, S] of [["LLVM đọc, NASM ghép", L.map(x => x && doi(x.t))], ["ndisasm đọc, NASM ghép", N.map((x, i) => x && X[i] && x.n === X[i].n && !/\brip\b|\*2[-+\]]|\brel\b|^(j\w+|call|loop\w*|xbegin)\b/.test(x.t) ? x.t : null)]]) {
      const B = await ghepNasm(S), I = B.map((b, i) => i).filter(i => S[i] && typeof B[i] !== "string"), b2 = Buffer.concat(I.map(i => B[i])), [X2, V2] = await Promise.all([doc("xed", "x86", b2), doc("llvm", "x86", b2)]);
      S.forEach((t, i) => { if (t && typeof B[i] === "string") bao(`TỪ CHỐI | ${huong} | ${ten(t)}`, { ma: c.subarray(16 * i, 16 * i + 16).toString("hex"), chu: t, loi: B[i] }); });
      I.forEach((i, j) => { tong++; const a = X[i], b = X2[j]; if (a && b && xep(a.t) === xep(b.t)) { dat++; return; } if (!a && V[i] && V2[j] && xep(V[i].t) === xep(V2[j].t)) return; bao(`NGHĨA | ${huong} | ${ten(S[i])}`, { ma: c.subarray(16 * i, 16 * i + 16).toString("hex"), ra: B[i].toString("hex"), chu: S[i], sau: `xed: ${a && a.t} -> ${b && b.t}` }); });
    }
    N.forEach((x, i) => { if (X[i] && !x) bao(`ĐỌC | ndisasm không đọc | ${ten(X[i].t)}`, { ma: c.subarray(16 * i, 16 * i + 16).toString("hex"), chu: X[i].t }); else if (X[i] && x.n !== X[i].n) bao(`DÀI | ndisasm/xed | ${ten(X[i].t)}`, { ma: c.subarray(16 * i, 16 * i + 16).toString("hex"), chu: x.t + " | " + X[i].t }); });
  }
  fs.writeFileSync(`${process.env.HOME}/a/lech-nasm-${hat}${process.env.DUOI || ""}.json`, JSON.stringify(G)); const T = {}; for (const [k, g] of Object.entries(G)) { const q = k.split(" | ").slice(0, 2).join(" | "); (T[q] ||= [0, 0])[0]++; T[q][1] += g.n; }
  console.log(`${tong} lượt ghép, ${dat} khớp`); for (const [k, v] of Object.entries(T)) console.log(`  ${k}: ${v[0]} tên lệnh, ${v[1]} lần`);
})();
