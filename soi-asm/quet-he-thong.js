// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// ARM64: quét hết mọi mã lệnh hệ thống (SYS, SYSL, MSR, MRS, SYSP, MSRR, MRRS, HINT), không lấy mẫu.   node quet-he-thong.js [phần/tổng]
"use strict";
const { vong, ten } = require("./soi.js"), fs = require("fs"), W = [], G = {}, TEN = {};
for (let k = 0; k < 16384; k++) {
  const f = ((k >> 11) << 16) | ((k & 0x7ff) << 5);                                                    // op1, CRn, CRm, op2
  for (const rt of [31, 6]) for (const L of [0, 1]) W.push(0xd5080000 | L << 21 | f | rt);              // sys, sysl
  for (const o0 of [0, 1]) for (const L of [0, 1]) { W.push(0xd5100000 | L << 21 | o0 << 19 | f | 6); W.push(0xd5500000 | L << 21 | o0 << 19 | f | 6); }   // msr, mrs, msrr, mrrs
  for (const rt of [31, 6]) W.push(0xd5480000 | f | rt);                                               // sysp
  if (k < 2048) { W.push(0xd503201f | k << 5 & 0xfe0); W.push(0xd500401f | (k >> 8 & 7) << 16 | (k & 255) << 5); }
}
const [p, t] = (process.argv[2] || "0/1").split("/").map(Number), N = 20000, chuan = s => s.toLowerCase().replace(/[#\s]|0x/g, "").replace(/s0([0-3])_|s(\d)_/g, "s$1$2_");
(async () => {
  for (let i = p * N; i < W.length; i += t * N) {
    const w = W.slice(i, i + N), c = Buffer.alloc(4 * w.length); w.forEach((x, j) => c.writeUInt32LE(x >>> 0, 4 * j));
    const { D, lech } = await vong("arm64", c);
    for (const l of lech) if (l.loai === "NGHĨA" || l.loai === "TỪ CHỐI") { const k = `${l.loai} | ${l.may} | ${ten(l.chu)}`; (G[k] ||= { n: 0, vd: [] }).n++; if (G[k].vd.length < 400) G[k].vd.push(l); }
    w.forEach((x, j) => { const a = D.gnu[j], b = D.llvm[j]; if (!a || !b) return; const tho = s => /^(sysl?|sysp)\b|s\d_\d_c\d+_c\d+_\d/i.test(s); if (!tho(a.t) && !tho(b.t) && chuan(a.t) !== chuan(b.t)) TEN[(x >>> 0).toString(16)] = [a.t, b.t]; });
  }
  fs.writeFileSync(`${process.env.HOME}/a/quet-${p}.json`, JSON.stringify({ G, TEN })); console.log(`phần ${p}: ${W.length} mã tất cả, khác tên ${Object.keys(TEN).length}`);
})();
