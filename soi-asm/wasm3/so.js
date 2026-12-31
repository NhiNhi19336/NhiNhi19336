// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// So mọi máy với mốc @_x.   node so.js <hạt> <số bài> <máy,máy,...|het> [bỏ tính năng]   MOC=<tên máy> đổi máy chạy mốc
"use strict";
const fs = require("fs"), os = require("os"), cp = require("child_process"), { MAY, MOC, chay } = require("./may.js"), [hat, n, ds = "het", bo = ""] = process.argv.slice(2), T = fs.mkdtempSync(os.tmpdir() + "/so3-"), k = 4;
(async () => {
  const t0 = Date.now(), nhom = Math.ceil(+n / k); await Promise.all(Array.from({ length: k }, (_, i) => new Promise(r => cp.execFile(process.execPath, [__dirname + "/sinh.js", T, String(+hat + i * nhom), String(nhom), bo], (e, o, x) => { if (e) console.log("bộ sinh hỏng: " + x.slice(0, 400)); r(); }))));
  const b = await chay(process.env.MOC ? MAY[process.env.MOC] : MOC, T + "/b", 100), ten = ds === "het" ? Object.keys(MAY) : ds.split(","), bai = Object.keys(b), tot = bai.filter(x => !/LOI|HET|CHẾT|HẾT/.test(b[x])), so = tot.flatMap(x => b[x].split(" ")).filter(x => x !== "-");
  console.log(`${bai.length} bài, mốc chạy được ${tot.length}, ${so.length} kết quả, ${so.filter(x => x === "T").length} bẫy, sinh và chạy mốc ${((Date.now() - t0) / 1000).toFixed(0)} s`); const xep = [...ten], ra = [];
  await Promise.all(Array.from({ length: 3 }, async () => { while (xep.length) { const t = xep.shift(), t1 = Date.now(), a = await chay(MAY[t], T + "/a", 90), L = tot.filter(x => a[x] !== b[x]); const kho = L.filter(x => /^LOI/.test(a[x])), chet = L.filter(x => /^(CHẾT|HẾT)/.test(a[x])), sai = L.filter(x => !/^(LOI|CHẾT|HẾT)/.test(a[x])); ra.push([t, sai, chet, kho]);
    console.log(`${t.padEnd(16)} sai số ${sai.length}, chết ${chet.length}, từ chối ${kho.length}, ${((Date.now() - t1) / 1000).toFixed(0)} s`); const nh = {}; for (const x of [...chet, ...kho]) { const c = a[x].replace(/#\d+(:"\w+")?|@\+\d+|0x[0-9a-f]+|\d+/g, "").slice(0, 110); (nh[c] ??= []).push(x); } for (const [c, v] of Object.entries(nh).sort((p, q) => q[1].length - p[1].length).slice(0, 4)) console.log(`    ${v.length} ${+v[0]} ${a[v[0]].slice(0, 260)}`); if (sai.length) console.log("    sai số: " + sai.slice(0, 8).map(Number).join(" ")); } }));
  fs.writeFileSync(`${os.homedir()}/g/so-${hat}.json`, JSON.stringify(ra)); if (process.env.GIU) console.log(T); else fs.rmSync(T, { recursive: true, force: true });
})();
