// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Phát cùng một chương trình ra hai bản: (A) .wasm đời 3.0 viết thẳng byte; (B) @_x 2.0, tham chiếu là địa chỉ trong bộ nhớ, ngoại lệ là biến toàn cục X.
// Bản B ghép bằng trình ghép của repo @_x, làm mốc cho bản A.
"use strict";
const fs = require("fs"), ATX = process.env.ATX || require("os").homedir() + "/neutral-assembly", { assemble } = require(ATX + "/src/ghep.js");
const MA = {}; for (const l of fs.readFileSync(ATX + "/tests/dac-ta-2.0.txt", "utf8").split("\n")) if (l && l[0] !== "#") { const [n, t] = l.split(" "); if (!(t in MA)) MA[t] = n; }
const mn = s => s.trim().split(/\s+/).map(w => MA[w] ? "@" + MA[w] : w).join(" ");                            // tên lệnh 2.0 -> @N
const u = n => { const r = []; n = BigInt(n); do { let b = Number(n & 127n); n >>= 7n; if (n) b |= 128; r.push(b); } while (n); return r; };
const s = n => { const r = []; n = BigInt(n); for (;;) { const b = Number(n & 127n); n >>= 7n; if ((n === 0n && !(b & 64)) || (n === -1n && b & 64)) { r.push(b); return r; } r.push(b | 128); } };
const HT = { any: 0x6e, eq: 0x6d, i31: 0x6c, struct: 0x6b, array: 0x6a, none: 0x71, func: 0x70, nofunc: 0x73, extern: 0x6f, noextern: 0x72, exn: 0x69, noexn: 0x74 };
const NUM = { i: 127, l: 126, f: 125, d: 124 }, PACK = { b: 0x78, h: 0x77 };                                // b, h: ô 8 và 16 bit trong struct, array
const ht = h => typeof h === "number" ? s(h) : [HT[h]], vt = t => typeof t === "string" ? [NUM[t] || PACK[t]] : [t.n ? 0x63 : 0x64, ...ht(t.h)];
const lt = t => typeof t === "string" ? NUM[t] || 127 : 127;                                                // kiểu ở bản B
// chỗ đặt trong bộ nhớ bản B
const B = { MASK: 1024, FN: 2048, SEGL: 3072, ESEGL: 3328, TM: 3584, MM: 3840, SEG: 4096, TAB: 0x6000, TCAP: 128, ESEG: 0x8000, MEM: 0x10000, MCAP: 3, HEAP: 0x100000, TRANG: 2000 };

class Khoi {                                                                                               // một thân hàm (hoặc một biểu thức hằng) đang viết
  constructor(M, ps = []) { this.M = M; this.a = []; this.b = []; this.loc = ps.map(t => ({ t })); this.np = ps.length; this.tam = []; this.ca = []; this.cb = []; this.h = "fx"; }
  A(...x) { this.a.push(...x); return this; } B(x) { this.b.push(x); return this; }
  n(ten) { const [p, k] = MA[ten].split(":").map(Number); this.a.push(p); if (k !== undefined) this.a.push(...u(k)); this.b.push("@" + MA[ten]); return this; }   // lệnh 2.0 không toán hạng
  hang(t, v) { if (t === "i") this.A(65, ...s(BigInt.asIntN(32, BigInt(v)))).B("@65 " + BigInt.asIntN(32, BigInt(v))); else if (t === "l") this.A(66, ...s(BigInt.asIntN(64, BigInt(v)))).B("@66 " + BigInt.asIntN(64, BigInt(v)));
    else { const w = t === "f" ? 4 : 8, x = BigInt.asUintN(8 * w, BigInt(v)), r = []; for (let i = 0; i < w; i++) r.push(Number(x >> BigInt(8 * i) & 255n)); this.A(t === "f" ? 67 : 68, ...r).B(`@${t === "f" ? 67 : 68} 0x${x.toString(16)}`); } return this; }
  bien(t) { this.loc.push({ t }); return this.loc.length - 1; }
  lay(i) { return this.A(32, ...u(i)).B("@32 " + i); } dat(i) { return this.A(33, ...u(i)).B("@33 " + i); } giu(i) { return this.A(34, ...u(i)).B("@34 " + i); }
  glay(i) { return this.A(35, ...u(i)).B("@35 g" + i); } gdat(i) { return this.A(36, ...u(i)).B("@36 g" + i); }
  T(t) { this.tam.push(lt(t)); return { tam: this.tam.length - 1 }; } bl(op, x) { this.b.push({ op, ...x }); return this; }                // biến tạm chỉ có ở bản B
  g(ten, ...hs) { this.M.can(ten); return this.B(hs.map(x => `@65 ${x} `).join("") + "@16 " + ten); }              // gọi hàm phụ của bản B
  // khối: op 2 block, 3 loop, 4 if; nhãn là chuỗi, hai bản tự tính độ sâu
  mo(op, l, t) { return this.moA(op, l, t).moB(op, l, t); }
  moA(op, l, t) { this.a.push(op, ...(t === undefined ? [64] : Array.isArray(t) ? (t.length === 0 ? [64] : t.length === 1 ? vt(t[0]) : s(this.M.kf([], t))) : vt(t))); this.ca.push(l); return this; }
  moB(op, l, t) { this.b.push(`@${op}` + (t === undefined ? "" : " " + lt(t))); this.cb.push(l); return this; }
  dongA() { this.a.push(11); this.ca.pop(); return this; } dongB() { this.b.push("@11"); this.cb.pop(); return this; } dong() { return this.dongA().dongB(); }
  khac() { return this.A(5).B("@5"); }
  sau(c, l) { const i = c.lastIndexOf(l); if (i < 0) throw Error("nhãn " + l); return c.length - 1 - i; }
  nA(op, l) { return this.A(op, ...u(this.sau(this.ca, l))); } nB(op, l) { return this.B(`@${op} ${this.sau(this.cb, l)}`); } nhay(op, l) { return this.nA(op, l).nB(op, l); }
  dc() { return this.B("@35 X").nB(13, this.h); }                                                          // sau mỗi lời gọi: có ngoại lệ thì tới chỗ bắt
  thanB(ret) { const c = this.loc.length; const kb = [...this.loc.slice(this.np).map(x => lt(x.t)), ...this.tam]; return (kb.length ? "@0:2 " + kb.join(" ") + "\n" : "") + this.b.map(x => typeof x === "string" ? x : `@${x.op} ${c + x.tam}`).join("\n"); }
  thanA() { const l = this.loc.slice(this.np), c = [...u(l.length), ...l.flatMap(x => [1, ...vt(x.t)]), ...this.a, 11]; return [...u(c.length), ...c]; }
}

// hàm phụ của bản B, sinh khi cần. L: nạp và ghi theo kiểu, mỗi phần tử chiếm 8 byte.
const LD = { i: "i32.load", l: "i64.load", f: "f32.load", d: "f64.load" }, ST = { i: "i32.store", l: "i64.store", f: "f32.store", d: "f64.store" };
const nen = t => typeof t === "string" ? (PACK[t] ? "i" : t) : "i";
const BAY = "if unreachable end";
function phu(M, ten) {                                                                                     // trả [tham số, kết quả, thân]
  const [k, x, y] = ten.split("_"), i = "127", l = "126", lx = x && NUM[x];
  switch (k) {
    case "al": return [[i, i], i, `@0:2 ${i}\nglobal.get hp local.tee 2 i32.const ${B.TRANG * 65536 - 200000} i32.gt_u if i32.const 1 global.set het unreachable end global.get hp local.get 1 i32.const 7 i32.add i32.const -8 i32.and i32.add global.set hp local.get 2 local.get 0 i32.store 2 0 local.get 2`];
    case "nn": return [[i], i, `local.get 0 i32.eqz ${BAY} local.get 0`];
    case "ss": return [[i, lx, i], "", `local.get 0 @16 nn local.get 2 i32.add local.get 1 ${ST[x]}`];
    case "o": return [[i, i], i, `local.get 0 @16 nn i32.load 2 4 local.get 1 i32.le_u ${BAY} local.get 0 local.get 1 i32.const 3 i32.shl i32.add`];   // địa chỉ ô mảng, trừ 8
    case "ag": return [[i, i], lx, `local.get 0 local.get 1 @16 o ${LD[x]} 0 8`];
    case "as": return [[i, i, lx], "", `local.get 0 local.get 1 @16 o local.get 2 ${ST[x]} 0 8`];
    case "ad": return [[i, i], i, `@0:2 ${i}\nlocal.get 0 i32.const 100000 i32.gt_u if i32.const 1 global.set het unreachable end local.get 1 local.get 0 i32.const 3 i32.shl i32.const 8 i32.add @16 al local.tee 2 local.get 0 i32.store 2 4 local.get 2`];
    case "rg": return [[i, i, i], "", `local.get 0 @16 nn i32.load 2 4 i64.extend_i32_u local.get 1 i64.extend_i32_u local.get 2 i64.extend_i32_u i64.add i64.lt_u ${BAY}`];   // mảng, đầu, số
    case "afl": return [[i, i, lx, i], "", `local.get 0 local.get 1 local.get 3 @16 rg @2 @3 local.get 3 i32.eqz @13 1 local.get 0 local.get 1 local.get 2 @16 as_${x} local.get 1 i32.const 1 i32.add local.set 1 local.get 3 i32.const 1 i32.sub local.set 3 @12 0 end end`];
    case "an": return [[lx, i, i], i, `@0:2 ${i}\nlocal.get 1 local.get 2 @16 ad local.tee 3 i32.const 0 local.get 0 local.get 1 @16 afl_${x} local.get 3`];
    case "acp": return [[i, i, i, i, i], "", `local.get 0 local.get 1 local.get 4 @16 rg local.get 2 local.get 3 local.get 4 @16 rg ${[0, 2].map(p => `local.get ${p} i32.const 8 i32.add local.get ${p + 1} i32.const 3 i32.shl i32.add`).join(" ")} local.get 4 i32.const 3 i32.shl memory.copy`];
    case "nT": { const T = M.types[x], id = M.canon[x]; return [T.fs.map(f => lt(f.t)), i, `@0:2 ${i}\ni32.const ${id} i32.const ${8 + 8 * T.fs.length} @16 al local.set ${T.fs.length} ${T.fs.map((f, j) => `local.get ${T.fs.length} local.get ${j} ${ST[nen(f.t)]} 0 ${8 + 8 * j}`).join(" ")} local.get ${T.fs.length}`]; }
    case "af": { const T = M.types[x], n = +y, t = nen(T.fs[0].t); return [Array(n).fill(lt(T.fs[0].t)), i, `@0:2 ${i}\ni32.const ${n} i32.const ${M.canon[x]} @16 ad local.set ${n} ${Array.from({ length: n }, (_, j) => `local.get ${n} local.get ${j} ${ST[t]} 0 ${8 + 8 * j}`).join(" ")} local.get ${n}`]; }
    case "sg": return [[i, i, i, i], i, `local.get 0 i64.extend_i32_u local.get 1 i64.extend_i32_u i64.const ${x} i64.mul i64.add local.get 2 i32.load 0 4 i64.extend_i32_u i64.gt_u ${BAY} local.get 2 i32.load 0 0 local.get 0 i32.add`];   // (s, n, chỗ ghi đoạn, _) -> địa chỉ; x: byte mỗi phần tử
    case "se": return [[i, i, i, i], i, `local.get 0 i64.extend_i32_u local.get 1 i64.extend_i32_u i64.add local.get 2 i32.load 0 4 i64.extend_i32_u i64.gt_u ${BAY} local.get 2 i32.load 0 0 local.get 0 i32.const 2 i32.shl i32.add`];   // như sg, cho đoạn phần tử
    case "aid": { const e = { b: [1, "i32.load8_u", "i"], h: [2, "i32.load16_u", "i"], i: [4, "i32.load", "i"], l: [8, "i64.load", "l"], f: [4, "f32.load", "f"], d: [8, "f64.load", "d"], r: [4, "i32.load", "i"] }[x];      // (mảng, đích, s, n, đoạn)
      return [[i, i, i, i, i], "", `@0:2 ${i}\nlocal.get 0 local.get 1 local.get 3 @16 rg local.get 2 local.get 3 local.get 4 i32.const 0 @16 ${x === "r" ? "se" : "sg_" + e[0]} local.set 5 @2 @3 local.get 3 i32.eqz @13 1 local.get 0 local.get 1 local.get 5 ${e[1]} 0 0 @16 as_${e[2]} local.get 5 i32.const ${e[0]} i32.add local.set 5 local.get 1 i32.const 1 i32.add local.set 1 local.get 3 i32.const 1 i32.sub local.set 3 @12 0 end end`]; }
    case "and": { const z = { b: 1, h: 2, i: 4, l: 8, f: 4, d: 8, r: 4 }[x]; return [[i, i, i, i], i, `@0:2 ${i}\nlocal.get 0 local.get 1 local.get 2 i32.const 0 @16 ${x === "r" ? "se" : "sg_" + z} drop local.get 1 local.get 3 @16 ad local.tee 4 i32.const 0 local.get 0 local.get 1 local.get 2 @16 aid_${x} local.get 4`]; }   // (s, n, đoạn, id)
    case "rt": { const n = +y; let v; if (x === "i31") v = "local.get 0 i32.const 1 i32.and"; else if (["any", "eq", "extern", "exn"].includes(x)) v = "i32.const 1"; else if (["none", "nofunc", "noextern", "noexn"].includes(x)) v = "i32.const 0";
      else { const bit = { struct: 60, array: 61, func: 62 }[x] ?? M.canon[x]; v = `local.get 0 i32.const 1 i32.and if ${i} i32.const 0 else local.get 0 i32.load 0 0 i32.const 3 i32.shl i64.load 0 ${B.MASK} i64.const ${bit} i64.shr_u i32.wrap_i64 i32.const 1 i32.and end`; }
      return [[i], i, `local.get 0 i32.eqz if ${i} i32.const ${n} else ${v} end`]; }
    case "rc": return [[i], i, `local.get 0 @16 rt_${x}_${y} i32.eqz ${BAY} local.get 0`];
    case "tg": return [[i, i], i, `local.get 1 @16 tn local.get 0 i32.le_u ${BAY} local.get 1 i32.const ${B.TCAP} i32.mul local.get 0 i32.add i32.const 2 i32.shl i32.load 0 ${B.TAB}`];
    case "tn": return [[i], i, `local.get 0 i32.const 3 i32.shl i32.load 0 ${B.TM}`];
    case "tk": return [[i, i, i], i, `local.get 0 i64.extend_i32_u local.get 1 i64.extend_i32_u i64.add local.get 2 @16 tn i64.extend_i32_u i64.gt_u ${BAY} local.get 2 i32.const ${B.TCAP * 4} i32.mul local.get 0 i32.const 2 i32.shl i32.add i32.const ${B.TAB} i32.add`];   // (i, n, bảng) -> địa chỉ
    case "tfl": return [[i, i, i, i], "", `@0:2 ${i}\nlocal.get 0 local.get 2 local.get 3 @16 tk local.set 4 @2 @3 local.get 2 i32.eqz @13 1 local.get 4 local.get 1 i32.store local.get 4 i32.const 4 i32.add local.set 4 local.get 2 i32.const 1 i32.sub local.set 2 @12 0 end end`];
    case "tgr": return [[i, i, i], i, `@0:2 ${i}\nlocal.get 2 @16 tn local.set 3 local.get 1 i64.extend_i32_u local.get 3 i64.extend_i32_u i64.add local.get 2 i32.const 3 i32.shl i32.load 0 ${B.TM + 4} i64.extend_i32_u i64.gt_u if i32.const -1 return end local.get 2 i32.const 3 i32.shl local.get 3 local.get 1 i32.add i32.store 0 ${B.TM} local.get 3 local.get 0 local.get 1 local.get 2 @16 tfl local.get 3`];
    case "tcp": return [[i, i, i, i, i], "", "local.get 0 local.get 2 local.get 3 @16 tk local.get 1 local.get 2 local.get 4 @16 tk local.get 2 i32.const 2 i32.shl memory.copy"];
    case "tin": return [[i, i, i, i, i], "", "local.get 0 local.get 2 local.get 3 @16 tk local.get 1 local.get 2 local.get 4 i32.const 0 @16 se local.get 2 i32.const 2 i32.shl memory.copy"];
    case "w": return [[l], i, "local.get 0 i64.const 4294967295 i64.gt_u if i32.const -1 return end local.get 0 i32.wrap_i64"];
    case "ea": return [[l, l, i, i], i, `@0:2 ${l}\nlocal.get 3 i32.const 3 i32.shl i64.load32_u 0 ${B.MM} local.tee 4 local.get 0 i64.lt_u ${BAY} local.get 4 local.get 1 i64.lt_u ${BAY} local.get 0 local.get 1 i64.add local.get 2 i64.extend_i32_u i64.add local.get 4 i64.gt_u ${BAY} local.get 3 i32.const ${B.MCAP * 65536} i32.mul i32.const ${B.MEM} i32.add local.get 0 i32.wrap_i64 i32.add local.get 1 i32.wrap_i64 i32.add`];
    case "eb": return [[l, l, i], i, `local.get 1 i64.const 4294967295 i64.gt_u ${BAY} local.get 0 local.get 1 i32.const 0 local.get 2 @16 ea drop local.get 2 i32.const ${B.MCAP * 65536} i32.mul i32.const ${B.MEM} i32.add local.get 0 i32.wrap_i64 i32.add`];   // (đầu, số byte, bộ nhớ)
    case "mfl": return [[l, i, l, i], "", "local.get 0 local.get 2 local.get 3 @16 eb local.get 1 local.get 2 i32.wrap_i64 memory.fill"];
    case "mcp": return [[l, l, l, i, i], "", "local.get 0 local.get 2 local.get 3 @16 eb local.get 1 local.get 2 local.get 4 @16 eb local.get 2 i32.wrap_i64 memory.copy"];
    case "min": return [[l, i, i, i, i], "", "local.get 0 local.get 2 i64.extend_i32_u local.get 3 @16 eb local.get 1 local.get 2 local.get 4 i32.const 0 @16 sg_1 local.get 2 memory.copy"];
    case "mgr": return [[l, i], l, `@0:2 ${l}\nlocal.get 1 i32.const 3 i32.shl i64.load32_u 0 ${B.MM} i64.const 16 i64.shr_u local.set 2 local.get 0 i64.const 65536 i64.gt_u if i64.const -1 return end local.get 0 local.get 2 i64.add local.get 1 i32.const 3 i32.shl i64.load32_u 0 ${B.MM + 4} i64.gt_u if i64.const -1 return end local.get 1 i32.const 3 i32.shl local.get 0 local.get 2 i64.add i64.const 16 i64.shl i64.store32 0 ${B.MM} local.get 2`];
    case "nx": { const g = M.tags[x]; return [g.map(lt), "", `@0:2 ${i}\ni32.const ${+x} i32.const ${8 + 8 * g.length} @16 al local.set ${g.length} ${g.map((t, j) => `local.get ${g.length} local.get ${j} ${ST[nen(t)]} 0 ${8 + 8 * j}`).join(" ")} local.get ${g.length} global.set X`]; }
    case "mw": return [[l, l], l, "@0:2 126 126 126 126\n" + (x === "u" ? "" : "") + "local.get 0 i64.const 4294967295 i64.and local.set 2 local.get 0 i64.const 32 i64.shr_u local.set 3 local.get 1 i64.const 4294967295 i64.and local.tee 4 local.get 3 i64.mul local.get 2 local.get 4 i64.mul i64.const 32 i64.shr_u i64.add local.set 5 local.get 1 i64.const 32 i64.shr_u local.tee 4 local.get 3 i64.mul local.get 5 i64.const 32 i64.shr_u i64.add local.get 5 i64.const 4294967295 i64.and local.get 4 local.get 2 i64.mul i64.add i64.const 32 i64.shr_u i64.add" + (x === "s" ? " local.get 0 i64.const 63 i64.shr_s local.get 1 i64.and i64.sub local.get 1 i64.const 63 i64.shr_s local.get 0 i64.and i64.sub" : "")];   // nửa cao
  }
  throw Error("hàm phụ " + ten);
}
module.exports = { MA, mn, u, s, ht, vt, lt, nen, NUM, PACK, B, Khoi, phu, assemble };
