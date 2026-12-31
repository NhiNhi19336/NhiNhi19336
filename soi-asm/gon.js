// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Gom kết quả của soi.js cho dễ đọc, bỏ các chỗ đã biết là cùng nghĩa.   node gon.js <tệp lệch> <loại> [số dòng]
const fs = require("fs"), G = JSON.parse(fs.readFileSync(process.argv[2])), loai = process.argv[3], c = {};
const xep = t => t.split(/[ ,]+/).sort().join(" "), LANH = /^(nop|xchg|ls[l]|lar|j\w+|loop\w*|enter|xlat|frstor|fldenv|fnst?env|fnsave|addr32|ntl|mov[wlq]? .*%[c-gs]s\b|(notrack |call|lcall|leave|s?ldt|str|smsw|iret|lret)\w*\b|(xrelease|xacquire|rep|repne|repnz)\b)/;
const eiz = s => s.replace(/^addr32 /, "").replace(/,?%[er]iz(,\d)?/g, "").replace(/0x(ffffffff)?([89a-f][0-9a-f]{7})(?=[(,]|$)/g, (_, a, b) => "-0x" + (0x100000000 - parseInt(b, 16)).toString(16)).replace("()", "");   // cùng địa chỉ, chỉ khác cách mã hóa
const imm16 = s => /\w+w \$/.test(s) ? s.replace(/\$-0x(\w+)/, (_, a) => "$0x" + (65536 - parseInt(a, 16)).toString(16)).replace("{evex} ", "") : s;
for (const [k, g] of Object.entries(G)) { if (!k.startsWith(loai)) continue; const [, may, t] = k.split(" | ");
  for (const v of g.vd) {
    if (loai === "NGHĨA") { if (LANH.test(v.chu)) continue; const S = v.sau.split(" ; ").map(x => x.split(/: (?=\S)| -> /)); if (S.every(x => x[2] && (xep(eiz(imm16(x[1]))) === xep(eiz(imm16(x[2]))) || /^vcmp/.test(v.chu) && /^cs đọc/.test(may)))) continue; }
    const e = loai === "TỪ CHỐI" ? may + " # " + v.loi.replace(/[`'].*/, "") : k; const q = (c[e] ||= { n: 0, t: new Set(), v: [] }); q.n++; q.t.add(t); q.v.push(v); } }
for (const [e, q] of Object.entries(c).sort((a, b) => b[1].t.size - a[1].t.size).slice(0, +(process.argv[4] || 40))) { console.log(`${q.t.size} tên | ${e} | ${[...q.t].slice(0, 8).join(",")}`); for (const v of q.v.slice(0, loai === "TỪ CHỐI" ? 2 : 1)) console.log("     ", v.ma.replace(/(90)+$/, ""), v.ra ? "=> " + v.ra.replace(/(90)+$/, "") : "", "|", v.chu, v.loi ? "| " + v.loi : "", v.sau ? "| " + v.sau.slice(0, 230) : ""); }
