// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Gài lỗi vào nghĩa của lệnh ở bản A (như thể máy chạy hiểu sai lệnh đó), xem so với mốc @_x có thấy không.   node loi-co-y.js [số bài mỗi lỗi] [hạt]
"use strict";
const fs = require("fs"), os = require("os"), { Khoi, Sinh, lam, dayNgau } = require("./sinh.js"), { s } = require("./phat.js"), { MAY, MOC, chay } = require("./may.js"), [n = "150", hat = "700000", chon] = process.argv.slice(2);   // chon: chỉ lỗi có tên khớp mẫu này
const gc = (tu, sang) => x => { if (x[0] === 0xfb && x[1] === tu) x[1] = sang; return x; }, le = (a, b) => x => x[0] === a && x[1] === b ? [65, ...s(-2), 0x71, ...x] : x;   // số phần tử lẻ thì bỏ sót cái cuối
const LOI = {
  "array.get_s đọc như get_u": gc(12, 13), "array.get_u đọc như get_s": gc(13, 12), "struct.get_u đọc như get_s": gc(4, 3), "i31.get_u đọc như get_s": gc(30, 29), "i31.get_s đọc như get_u": gc(29, 30),
  "ref.test null trả 0 khi rỗng": gc(21, 20), "ref.test coi rỗng là đúng kiểu": gc(20, 21), "ref.cast null bẫy khi rỗng": gc(23, 22),
  "ref.test coi hai kiểu cùng cấu trúc là khác nhau": (x, M) => { if (x[0] === 0xfb && (x[1] === 20 || x[1] === 21) && x.length === 3 && x[2] < 0x40 && M.canon[x[2]] !== x[2]) return [...x.slice(0, 2), 0x71]; return x; },
  "array.fill sót phần tử cuối khi số lẻ": le(0xfb, 16), "array.copy sót phần tử cuối khi số lẻ": le(0xfb, 17), "array.init_data sót phần tử cuối khi số lẻ": le(0xfb, 18), "ref.eq luôn sai": x => x[0] === 0xd3 ? [0x1a, 0x1a, 65, 0] : x,
  "throw nhầm thẻ khác cùng chữ ký": (x, M) => { if (x[0] === 8 && x.length === 2) { const k = JSON.stringify(M.tags[x[1]]), j = M.tags.findIndex((g, i) => i !== x[1] && JSON.stringify(g) === k); if (j >= 0) return [8, j]; } return x; },
  "mul_wide_u tính như có dấu": x => { if (x[0] === 0xfc && x[1] === 22) x[1] = 21; return x; }, "sub128 quên mượn": x => x[0] === 0xfc && x[1] === 20 ? [0xfc, 20, 0x85, 0x42, 1, 0x7c] : x,
  "memory.copy lấy nhầm bộ nhớ đích làm nguồn": (x, M) => x[0] === 0xfc && x[1] === 10 && M.mems[x[2]].l === M.mems[x[3]].l ? [0xfc, 10, x[2], x[2]] : x,
  "memory.grow trả cỡ mới": x => x[0] === 0x40 && x.length <= 3 ? [...x, 0] : x,
};
delete LOI["memory.grow trả cỡ mới"];
const goc = Khoi.prototype.A;
(async () => {
  let bat = 0; const T = fs.mkdtempSync(os.tmpdir() + "/cy3-"), D = Object.entries(LOI).filter(([t]) => !chon || new RegExp(chon).test(t)), day = Array.from({ length: +n }, (_, i) => dayNgau(+hat + i)); fs.mkdirSync(T + "/b");
  day.forEach((d, i) => fs.writeFileSync(`${T}/b/${String(i).padStart(4, "0")}.wasm`, lam(d).B)); const b = await chay(MOC, T + "/b"); let oan = 0;
  const lamLoi = async ([ten, f], q) => { const dir = `${T}/a${q}`; fs.mkdirSync(dir); Khoi.prototype.A = f ? function (...x) { return goc.apply(this, f(x, this.M)); } : goc; day.forEach((d, i) => fs.writeFileSync(`${dir}/${String(i).padStart(4, "0")}.wasm`, lam(d).A)); Khoi.prototype.A = goc;
    const a = await chay(MAY["v8-liftoff"], dir), L = Object.keys(b).filter(k => a[k] !== b[k] && !/LOI/.test(a[k])), h = Object.values(a).filter(x => /LOI/.test(x)).length; if (!f) { oan = L.length; return console.log(`không gài gì: báo oan ${L.length}/${n}`); } if (L.length) bat++; console.log(`${L.length ? "BẮT ĐƯỢC" : "LỌT    "} ${ten}: ${L.length}/${n} bài thấy lệch${h ? `, ${h} bài hỏng tệp` : ""}`); };
  await lamLoi(["", null], "s"); for (const [q, l] of D.entries()) await lamLoi(l, q); console.log(`${bat}/${D.length} lỗi bị bắt, báo oan ${oan}`); fs.rmSync(T, { recursive: true, force: true });
})();
