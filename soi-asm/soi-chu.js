// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Cùng một dòng hợp ngữ, hai trình ghép phải ra mã cùng nghĩa. Đi hết các dạng đã gặp, thay độ lệch và số bằng giá trị ở mép.
//   node soi-chu.js <x86|nasm|arm64|riscv64> <hạt> [k mẫu mỗi dạng]      kết quả: ~/a/lech-chu-<chip>-<hạt>.json, đọc bằng gon.js
"use strict";
const fs = require("fs"), { CHIP, doc, ghep, ghepNasm } = require("./cong-cu.js"), { quet, rng, ten, chuan } = require("./soi.js"), { doi } = require("./soi-nasm.js");
const MEP = [1, 2, 4, 6, 8, 16, 24, 32, 64, 120, 126, 127, 128, 256, 504, 512, 1008, 1024, 2016, 2032, 4032, 4064, 4096, 8128, 32760, 65536], SO = [0, 1, 2, 3, 7, 8, 15, 16, 31, 32, 63, 64, 127, 128, 255, 256, 511, 1023, 2047, 4095, 32767, 32768, 65535];
function bien(m, t, R) {
  const N = a => a[Math.floor(R() * a.length)], dau = () => R() < 0.5 ? "-" : "";
  if (m === "x86") return t.replace(/-?0x[0-9a-f]+(?=\()/, () => dau() + N(MEP)).replace(/(^|[ ,])\((%r)/, (_, a, b) => a + dau() + N(MEP) + "(" + b).replace(/\$-?0x[0-9a-f]+/, m => R() < 0.5 ? m : "$" + N(SO.slice(0, 13)));
  if (m === "nasm") return t.replace(/ [-+] 0x[0-9a-f]+\]/, () => (R() < 0.5 ? " - " : " + ") + N(MEP) + "]").replace(/\[(r\w+)\]/, (_, r) => `[${r} + ${N(MEP)}]`);
  if (m === "arm64") return t.replace(/#-?(0x)?[0-9a-f]+(?=\D*$)/, m => R() < 0.2 ? m : "#" + (R() < 0.3 ? "-" : "") + N(SO.concat(MEP)));
  return t.replace(/, ?-?(0x)?[0-9a-f]+(?=$|\()/, m => R() < 0.2 ? m : ", " + dau() + N(SO));
}
const sangLlvm = t => t && t.replace(/\b(byte|[dqof]?word|[yzt]word)(?= \[)/g, (_, x) => ({ oword: "xmmword", yword: "ymmword", zword: "zmmword", tword: "tbyte" }[x] || x) + " ptr").replace(/\[(\ws):/g, "$1:[").replace(/\bst(\d)\b/g, "st($1)").replace(/\b[er]NONE\b/g, m => m[0] + "iz");
const xep = t => chuan(t).split(/[ ,]+/).sort().join(" ");
if (require.main === module) (async () => {
  const [m, hat, k = "2"] = process.argv.slice(2), chip = m === "nasm" ? "x86" : m, o = CHIP[chip].o, R = rng(+hat * 7919 + 3), H = quet(JSON.parse(fs.readFileSync(`${process.env.HOME}/a/kho-${chip}.json`)), +k, R), G = {}, t0 = Date.now(), GIO = +(process.env.GIO || 60) * 1000; let hai = 0, khop = 0, nhan = 0;
  const bao = (k, v) => { const g = (G[k] ||= { n: 0, vd: [] }); g.n++; if (g.vd.length < 4) g.vd.push(v); }, [a, b] = m === "nasm" ? ["nasm", "llvm-intel"] : ["gnu", "llvm"], may = chip === "x86" ? ["xed", "gnu", "llvm"] : ["gnu", "llvm", "cs"];
  while (H.length && Date.now() - t0 < GIO) {
    const c = Buffer.concat(H.splice(0, 16000).map(h => Buffer.from(h, "hex"))), D = await doc("llvm", chip, c, m === "nasm" ? ["--x86-asm-syntax=intel"] : []), D2 = m === "nasm" ? D : await doc("gnu", chip, c);
    const S = D.map((x, i) => { const y = R() < 0.5 && D2[i] ? D2[i] : x; if (!y || /^movprfx|\bbad\b|unknown|^(rex|\{rex2)/.test(y.t)) return null; const t = m === "nasm" ? doi(y.t) : y.t; return t && bien(m, t, R); });
    const N = D.map(x => x && x.n), [A, B] = await Promise.all([m === "nasm" ? ghepNasm(S) : ghep("gnu", chip, S, N), ghep(b, chip, m === "nasm" ? S.map(sangLlvm) : S, N)]), I = [];
    S.forEach((t, i) => { if (!t) return; const x = typeof A[i] !== "string", y = typeof B[i] !== "string"; if (x && y) { hai++; if (A[i].equals(B[i])) khop++; else I.push(i); } else if (x !== y) { nhan++; bao(`TỪ CHỐI | ${x ? a + " nhận, " + b + " không" : b + " nhận, " + a + " không"} | ${ten(t)}`, { ma: (x ? A : B)[i].toString("hex"), chu: t, loi: x ? B[i] : A[i] }); } });
    if (!I.length) continue; const ca = Buffer.concat(I.map(i => A[i])), cb = Buffer.concat(I.map(i => B[i])), X = {}, Y = {}; await Promise.all(may.map(async q => { [X[q], Y[q]] = await Promise.all([doc(q, chip, ca), doc(q, chip, cb)]); }));
    I.forEach((i, j) => { const kh = may.filter(q => X[q][j] && Y[q][j] ? X[q][j].t !== Y[q][j].t : X[q][j] || Y[q][j]); if (!kh.length || chip === "x86" && (!kh.includes("xed") || /\bj\w+ \.|loop|xbegin/.test(S[i])) || kh.every(q => X[q][j] && Y[q][j] && xep(X[q][j].t) === xep(Y[q][j].t))) { khop++; return; } bao(`NGHĨA | ${a} và ${b} ghép khác nhau | ${ten(S[i])}`, { ma: A[i].toString("hex"), ra: B[i].toString("hex"), chu: S[i], sau: kh.map(q => `${q}: ${X[q][j] ? X[q][j].t : "?"} -> ${Y[q][j] ? Y[q][j].t : "?"}`).join(" ; ") }); });
  }
  fs.writeFileSync(`${process.env.HOME}/a/lech-chu-${m}-${hat}${process.env.DUOI || ""}.json`, JSON.stringify(G)); console.log(`${m}: ${hai} dòng cả hai nhận, ${khop} cùng nghĩa, ${nhan} dòng một bên từ chối, ${((Date.now() - t0) / 1000).toFixed(0)} s, còn ${H.length}`);
})();
