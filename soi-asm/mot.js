// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Một lệnh qua mọi máy đọc:   node mot.js x86 0f6210 [mã khác ...]
const { doc, CHIP } = require("./cong-cu.js"); const [chip, ...H] = process.argv.slice(2), o = CHIP[chip].o;
const b = Buffer.concat(H.map(h => Buffer.concat([Buffer.from(h, "hex"), Buffer.alloc(16, chip === "x86" ? 0x90 : 0)]).subarray(0, o)));
(async () => { const D = {}; for (const m of chip === "x86" ? ["gnu", "llvm", "cs", "xed"] : ["gnu", "llvm", "cs"]) D[m] = await doc(m, chip, b); H.forEach((h, i) => { console.log(h); for (const m in D) console.log("   ", m.padEnd(5), D[m][i] ? D[m][i].n + " " + D[m][i].t : "không đọc"); }); })();
