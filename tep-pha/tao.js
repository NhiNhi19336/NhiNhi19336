// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
//
// Tạo tệp .wasm phá và hỏng, vô hại, vào ra/. Có ATX (bản clone neutral-assembly) thì ghép thêm hai mẫu giả và soi hết.
// Writes harmless hostile and broken .wasm files to ra/. With ATX (a neutral-assembly clone) it also builds the samples and inspects all.
//   node tao.js [số tệp hỏng / broken files = 50] [hạt / seed = 1]
"use strict";
const fs = require("fs"), path = require("path");
const so = Number(process.argv[2] ?? 50), RA = path.join(__dirname, "ra");
let h = Number(process.argv[3] ?? 1);
if (![so, h].every(x => Number.isInteger(x) && x >= 0) || so > 10000) { console.error("node tao.js [0..10000] [hạt / seed]"); process.exit(1); }
const ngau = n => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, h | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) % n; };

const u = n => { const r = []; do { r.push(n % 128 + (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n); return r; };
const B = (...p) => Buffer.concat(p.map(x => Buffer.from(x))), lap = (n, a) => Buffer.alloc(n * a.length, Buffer.from(a));
const DAU = [0, 0x61, 0x73, 0x6D, 1, 0, 0, 0], phan = (id, ...d) => { const b = B(...d); return B([id], u(b.length), b); };
const than = (...m) => { const b = B(...m); return B(u(b.length), b); };
const motHam = (...m) => B(DAU, phan(1, [1, 0x60, 0, 0]), phan(3, [1, 0]), phan(10, [1], than(...m)));
const TO = u(0xFFFFFFFF), M = 1 << 20;                          // 4 294 967 295 và 1 048 576

const PHA = {
  "rong": [],
  "khong-phai-wasm": Buffer.from("khong phai wasm"),
  "so-khong-dut": B(DAU, lap(M, [0x80])),
  "phan-khai-4-gib": B(DAU, [10], TO),
  ...Object.fromEntries([2, 3, 5, 7, 10, 11].map(i => [`phan-${i}-khai-4-ti-muc`, B(DAU, phan(i, TO))])),
  "4-ti-bien-cuc-bo": motHam([1], TO, [0x7F, 0x0B]),
  "bang-nhay-4-ti-nhan": motHam([0, 0x0E], TO, [0x0B]),
  "select-4-ti-kieu": motHam([0, 0x1C], TO, [0x0B]),
  "long-1-trieu-khoi": motHam([0], lap(M, [2, 0x40]), lap(M + 1, [0x0B])),
  "long-99-999-vong": motHam([0], lap(99999, [3, 0x40]), lap(100000, [0x0B])),
  "1-trieu-phan-rong": B(DAU, lap(M, [1, 0])),
  "ten-nhap-1-mb": B(DAU, phan(2, [1], u(M), lap(M, [0x1B]), [0, 0, 0])),
  "400-000-lenh-nap": B(DAU, phan(1, [1, 0x60, 1, 0x7F, 0]), phan(3, [1, 0]), phan(5, [1, 0, 1]), phan(10, [1], than([0, 0x20, 0], lap(4e5, [0x2D, 0, 0]), [0x1A, 0x0B]))),
  "chuoi-dai-1-mb": B(DAU, phan(5, [1, 0, 16]), phan(11, [1, 1], u(M), lap(M, [0x65]))),
};
// Tệp lành nhỏ (cộng hai số) để làm hỏng ngẫu nhiên. / A small sound file (adds two numbers) to break at random.
const LANH = B(DAU, phan(1, [1, 0x60, 2, 0x7F, 0x7F, 1, 0x7F]), phan(3, [1, 0]), phan(5, [1, 0, 1]), phan(7, [1, 4], Buffer.from("cong"), [0, 0]),
  phan(10, [1], than([0, 0x20, 0, 0x20, 1, 0x6A, 0x0B])), phan(11, [1, 0, 0x41, 0, 0x0B, 8], Buffer.from("xin chao")));
const hong = () => {
  if (ngau(4) === 0) return LANH.subarray(0, 8 + ngau(LANH.length - 8));
  const b = Buffer.from(LANH); for (let i = 1 + ngau(4); i--;) b[8 + ngau(b.length - 8)] = ngau(256); return b;
};

fs.mkdirSync(RA, { recursive: true });
for (const f of fs.readdirSync(RA)) if (f.endsWith(".wasm")) fs.unlinkSync(path.join(RA, f));
const ghi = (ten, b) => fs.writeFileSync(path.join(RA, ten + ".wasm"), Buffer.from(b));
for (const [ten, b] of Object.entries(PHA)) ghi("pha-" + ten, b);
ghi("lanh", LANH);
for (let i = 1; i <= so; i++) ghi("hong-" + String(i).padStart(5, "0"), hong());

const ATX = process.env.ATX || path.join(__dirname, "..", "..", "neutral-assembly");
const coAtx = fs.existsSync(path.join(ATX, "soi-tep", "soi.js"));
if (coAtx) {
  const { assemble } = require(path.resolve(ATX, "src", "ghep.js")), { nap, baoCao } = require(path.resolve(ATX, "soi-tep", "soi.js"));
  for (const t of ["may-dao-gia", "gia-vo"]) ghi("gia-" + t, assemble(fs.readFileSync(path.join(__dirname, t + ".lenh"), "utf8")).bytes);
  for (const f of fs.readdirSync(RA).sort()) {
    const s = Date.now(), { r } = baoCao(nap(path.join(RA, f)), f, null);
    console.log(`${f.padEnd(36)} ${String(Date.now() - s).padStart(5)} ms  hỏng/broken ${r.soHong}  ${[...new Set(r.dau.map(x => x.ma))].join(", ")}`);
  }
}
console.log(`${fs.readdirSync(RA).length} tệp trong / files in ${RA}${coAtx ? "" : "\nChưa thấy neutral-assembly nên bỏ hai mẫu giả và phần soi. / neutral-assembly not found: samples and inspection skipped."}`);
