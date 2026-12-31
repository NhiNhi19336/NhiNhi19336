// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Chạy mọi .wasm trong thư mục bằng máy JavaScript: Node, Bun, d8 (d8 [cờ] chay.js -- <thư mục> <tệp...>). Mỗi tệp một dòng: tên, k0..k7, m ("T" là bẫy hay ngoại lệ lọt ra).
"use strict";
const D8 = typeof readbuffer === "function", LAP = D8 ? 0 : +(process.env.LAP || 1);
function chay(ten, byte, lap) {
  let o;
  try {
    const M = new WebAssembly.Module(byte);
    for (let r = 0; r < lap; r++) {
      const x = new WebAssembly.Instance(M).exports, l = []; for (const n of ["k0", "k1", "k2", "k3", "k4", "k5", "k6", "k7", "m"]) if (!x[n]) l.push("-"); else try { l.push(BigInt.asUintN(64, x[n]()).toString(16)); } catch (e) { l.push("T"); if (!D8 && process.env.CHU) console.error(n, String(e.message || e)); }
      if (x.hetCho && x.hetCho()) l.unshift("HET"); if (o && o.join() !== l.join()) { o = ["LOI", `lần ${r} khác lần đầu: ${l.join(",")}`]; break; } o = l;
    }
  } catch (e) { o = ["LOI", String(e.message).replace(/\s+/g, " ")]; }
  return ten + " " + o.join(" ");
}
if (D8) { const [dir, lap, ...F] = arguments; for (const f of F) print(chay(f, readbuffer(`${dir}/${f}.wasm`), +lap)); }
else { const fs = require("fs"), [dir, tu = "0"] = process.argv.slice(2); for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".wasm")).sort().slice(+tu)) console.log(chay(f.slice(0, -5), new Uint8Array(fs.readFileSync(dir + "/" + f)), LAP)); }
