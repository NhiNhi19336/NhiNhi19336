// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Sinh chương trình WebAssembly 3.0 ngẫu nhiên, hợp lệ, tất định.   node sinh.js <thư mục> <hạt> <số bài> [tính năng bỏ, cách nhau dấu phẩy]
// Mọi lựa chọn lấy từ một dãy số; số 0 luôn là lựa chọn đơn giản nhất, nên rut.js rút nhỏ bài bằng cách cắt và hạ dãy số.
"use strict";
const fs = require("fs"), { MA, mn, u, s, ht, vt, lt, nen, NUM, PACK, B, Khoi, phu, assemble } = require("./phat.js");
const R0 = (n, h) => ({ n, h }), la = t => typeof t !== "string", COHA = ["any", "eq", "i31", "struct", "array"];
const HO = h => typeof h === "number" ? null : ["func", "nofunc"].includes(h) ? "func" : ["extern", "noextern"].includes(h) ? "extern" : ["exn", "noexn"].includes(h) ? "exn" : "any";
const rngDay = seed => { let x = seed >>> 0; return () => { x = (x + 0x6d2b79f5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; }; };

class Mo {
  constructor(day, bo = []) {
    this.day = day; this.vt = 0; this.bo = new Set(bo); this.types = []; this.nhom = []; this.them = []; this.fns = []; this.gs = []; this.tabs = []; this.mems = []; this.tags = []; this.segs = []; this.esegs = []; this.phuB = new Map(); this.nhan = 0;
  }
  R(n) { if (n <= 1) return 0; const v = this.vt < this.day.length ? this.day[this.vt] : 0; this.vt++; return v % n; }
  chon(a) { return a[this.R(a.length)]; } co(ten) { return !this.bo.has(ten); }
  can(ten) { if (this.phuB.has(ten)) return; this.phuB.set(ten, null); const p = phu(this, ten); this.phuB.set(ten, p); for (const m of p[2].matchAll(/@16 (\w+)/g)) this.can(m[1]); }
  kf(ps, rs) { const k = JSON.stringify([ps, rs]); let i = this.them.findIndex(x => x.k === k); if (i < 0) { i = this.them.length; this.them.push({ k, ps, rs }); } return this.types.length + i; }
  // ---- kiểu
  duoi(a, b) {                                                                                             // heap a có phải con của b
    if (a === b) return true; const na = typeof a === "number", nb = typeof b === "number";
    if (na && nb) return this.sup[a].has(this.canon[b]);
    if (na) { const k = this.types[a].k; return k === "func" ? b === "func" : b === k || b === "eq" || b === "any"; }
    if (nb) return this.types[b].k === "func" ? a === "nofunc" : a === "none";
    return { any: [], eq: ["any"], i31: ["eq", "any"], struct: ["eq", "any"], array: ["eq", "any"], none: ["i31", "eq", "any", "struct", "array"], nofunc: ["func"], noextern: ["extern"], noexn: ["exn"] }[a]?.includes(b) || false;
  }
  con(a, b) { return la(a) && la(b) ? a.n <= b.n && this.duoi(a.h, b.h) : a === b; }
  ho(h) { return typeof h === "number" ? (this.types[h].k === "func" ? "func" : "any") : HO(h); }
  coSan(h, lim) { return typeof h === "number" ? h < lim : ["any", "eq", "i31", "extern"].includes(h); }       // dựng được giá trị khác rỗng khi mới biết các kiểu < lim
  kieuO(lim, cuoi) {                                                                                       // kiểu một ô trong struct hoặc array
    const c = this.R(12); if (c < 2) return "i"; if (c < 4) return "l"; if (c < 6) return this.chon(["b", "h"]); if (c === 6) return this.chon(["f", "d"]);
    return this.kieuR(lim, cuoi);
  }
  kieuR(lim, cuoi) { const c = this.R(5), h = c < 2 && cuoi ? this.R(cuoi) : this.chon(["any", "eq", "i31", "struct", "array", "func", "extern", "none", ...(this.co("eh") ? ["exn"] : [])]); return R0(this.R(4) === 3 && this.coSan(h, lim) ? 0 : 1, h); }
  sinhKieu() {
    const ng = 1 + this.R(5);
    for (let g = 0; g < ng; g++) {
      const d = this.types.length;
      if (g && this.R(5) === 4) {                                                                          // chép nguyên một nhóm cũ: chỉ số khác nhưng là cùng kiểu
        const [a, b] = this.chon(this.nhom), doi = h => typeof h === "number" && h >= a && h < b ? h - a + d : h, dt = t => la(t) ? R0(t.n, doi(t.h)) : t;
        for (let i = a; i < b; i++) { const T = this.types[i]; this.types.push(T.k === "func" ? { ...T, ps: T.ps.map(dt), rs: T.rs.map(dt), sup: doi(T.sup) } : { ...T, fs: T.fs.map(f => ({ t: dt(f.t), m: f.m })), sup: doi(T.sup) }); }
      } else {
        const n = 1 + this.R(4), cuoi = d + n;
        for (let i = d; i < cuoi; i++) {
          const cha = this.types.map((T, j) => j).filter(j => !this.types[j].fin && this.R(3) === 2), sup = cha.length ? cha[cha.length - 1] : undefined, C = sup === undefined ? null : this.types[sup], k = C ? C.k : this.chon(["struct", "struct", "array", "func"]), fin = this.R(4) === 3;
          const hep = t => { if (!la(t) || this.R(2) === 0) return t; const c = [R0(0, t.h), ...[...Array(i).keys(), "i31", "none"].map(h => R0(t.n, h))].filter(x => { if (x.n === 0 && !this.coSan(x.h, i)) return false; return this.hopLe(x, t); }); return c.length ? this.chon(c) : t; };
          if (k === "struct") { const fs = C ? C.fs.map(f => f.m ? f : { t: hep(f.t), m: 0 }) : [], n2 = this.R(4) + (C ? 0 : 1); for (let j = 0; j < n2; j++) fs.push({ t: this.kieuO(i, cuoi), m: this.R(3) ? 1 : 0 }); this.types.push({ k, fs, sup, fin }); }
          else if (k === "array") this.types.push({ k, fs: C ? (C.fs[0].m ? C.fs : [{ t: hep(C.fs[0].t), m: 0 }]) : [{ t: this.R(3) === 2 ? this.chon(["b", "h"]) : this.kieuO(i, cuoi), m: this.R(4) ? 1 : 0 }], sup, fin });
          else { const rong = t => { if (!la(t) || this.R(2) === 0) return t; return R0(1, t.h); }; const p = () => { const c = this.R(6); return c < 2 ? "i" : c === 2 ? "l" : c === 3 ? this.chon(["f", "d"]) : this.kieuR(i, i); }; this.types.push(C ? { k, ps: C.ps.map(rong), rs: C.rs.map(hep), sup, fin } : { k, ps: Array.from({ length: this.R(4) }, p), rs: [this.R(2) ? p() : "l"], sup, fin }); }
        }
      }
      this.nhom.push([d, this.types.length]); this.tinhCanon();
    }
    for (const k of ["struct", "array"]) if (!this.types.some(T => T.k === k)) { const d = this.types.length; this.types.push({ k, fs: [{ t: "i", m: 1 }], fin: false }); this.nhom.push([d, d + 1]); this.tinhCanon(); }
  }
  hopLe(x, t) { if (!la(x)) return x === t; if (x.n > t.n) return false; const h = x.h; if (h === t.h) return true; if (typeof h === "number" && typeof t.h === "number") { let p = h; while (p !== undefined) { if (p === t.h) return true; p = this.types[p].sup; } return false; }   // khi nhóm chưa đóng: đi theo cha khai báo
    if (typeof h === "number") { const k = this.types[h].k; return k === "func" ? t.h === "func" : t.h === k || t.h === "eq" || t.h === "any"; } if (typeof t.h === "number") return this.types[t.h] && this.types[t.h].k !== "func" && h === "none"; return h === "i31" ? ["eq", "any"].includes(t.h) : h === "none" && COHA.includes(t.h); }
  tinhCanon() {
    const K = new Map(); this.canon = []; this.sup = [];
    for (const [a, b] of this.nhom) {
      const doi = h => typeof h !== "number" ? h : h >= a ? "r" + (h - a) : "c" + this.canon[h], dt = t => la(t) ? [t.n, doi(t.h)] : t;
      const k = JSON.stringify(this.types.slice(a, b).map(T => [T.k, T.fin, T.sup === undefined ? 0 : doi(T.sup), T.fs ? T.fs.map(f => [dt(f.t), f.m]) : [T.ps.map(dt), T.rs.map(dt)]])); if (!K.has(k)) K.set(k, a);
      for (let i = a; i < b; i++) { this.canon[i] = K.get(k) + i - a; const S = this.types[i].sup; this.sup[i] = new Set([this.canon[i], ...(S === undefined ? [] : this.sup[S])]); }
    }
  }
  heapNgau() { return this.R(3) ? this.R(this.types.length) : this.chon(["any", "eq", "i31", "struct", "array", "func", "extern"]); }
  macDinh(T) { return T.fs.every(f => !la(f.t) || f.t.n); }
}

// ---- viết biểu thức: E(f, t, d) để lại một giá trị có kiểu con của t
const HAI = { i: "add sub mul and or xor shl shr_s shr_u rotl rotr".split(" "), so: "eq ne lt_s lt_u gt_s gt_u le_s le_u ge_s ge_u".split(" ") };
const NAP = [["i32.load", "i", 4], ["i32.load8_s", "i", 1], ["i32.load16_u", "i", 2], ["i64.load", "l", 8], ["i64.load32_u", "l", 4], ["i64.load8_s", "l", 1], ["f32.load", "f", 4], ["f64.load", "d", 8]], GHI = [["i32.store", "i", 4], ["i32.store8", "i", 1], ["i64.store", "l", 8], ["i64.store16", "l", 2], ["f64.store", "d", 8], ["f32.store", "f", 4]];
class Sinh extends Mo {
  nh(p) { return p + this.nhan++; }
  // giá trị nhỏ nhất, luôn dựng được
  min(f, t, lim = 1e9) {
    if (!la(t)) return f.hang(t, 0); if (t.n) return this.rong(f, t.h);
    const h = t.h; if (["any", "eq", "i31"].includes(h)) return this.i31(f.hang("i", this.R(7)));
    if (h === "extern") { this.i31(f.hang("i", 5)); return f.A(0xfb, 27); }
    if (h === "func") return this.refFn(f, this.R(this.fns.length)); if (h === "struct" || h === "array") return this.min(f, R0(0, this.types.findIndex(T => T.k === h)), lim);
    const T = this.types[h]; if (T.k === "func") return this.refFn(f, this.fns.findIndex(F => F.ty !== undefined && this.duoi(F.ty, h)));
    if (T.k === "struct") { for (const x of T.fs) this.min(f, la(x.t) || NUM[x.t] ? x.t : "i"); return this.newS(f, h); }
    if (this.macDinh(T)) { f.hang("i", 1); return this.arrDef(f, h); } this.min(f, T.fs[0].t); return this.fixed(f, h, 1);
  }
  rong(f, h) { const x = typeof h === "number" ? h : h; f.A(0xd0, ...ht(x)).B("@65 0"); return f; }
  i31(f) { return f.A(0xfb, 28).B(mn("i32.const 1 i32.shl i32.const 1 i32.or")); }
  refFn(f, i) { return f.A(0xd2, ...u(i)).B("@65 " + (B.FN + 8 * i)); }
  newS(f, h) { f.A(0xfb, 0, ...u(h)); return f.g("nT_" + h); }
  arrDef(f, h) { return f.A(0xfb, 7, ...u(h)).g("ad", this.canon[h]); }
  fixed(f, h, n) { return f.A(0xfb, 8, ...u(h), ...u(n)).g(`af_${h}_${n}`); }
  khac0(f) { return f.g("nn"); }                                                                           // bản B: bẫy nếu rỗng
  bienCo(f, t) { return f.loc.map((x, i) => i).filter(i => !f.loc[i].an && this.con(f.loc[i].t, t)); }
  gCo(t, chiHang) { return this.gs.map((g, i) => i).filter(i => this.con(this.gs[i].t, t) && (!chiHang || !this.gs[i].m)); }
  // biểu thức hằng (khởi tạo biến toàn cục, đoạn phần tử)
  C(f, t, d) {
    if (!la(t)) { const c = this.gCo(t, true); if (c.length && this.R(4) === 3) return f.glay(this.chon(c)); if (d > 0 && (t === "i" || t === "l") && this.R(4) === 3) { this.C(f, t, d - 1); this.C(f, t, d - 1); return f.n((t === "i" ? "i32." : "i64.") + this.chon(["add", "sub", "mul"])); } return this.so(f, t); }
    const c = this.gCo(t, true); if (c.length && this.R(3) === 2) return f.glay(this.chon(c)); if (t.n && this.R(3) === 0 || d <= 0) return this.min(f, t);
    const ho = this.ho(t.h); if (ho === "func") return this.min(f, R0(typeof t.h === "number" || t.h === "func" ? 0 : 1, t.h)); if (ho === "exn" || ["none", "noextern"].includes(t.h)) return this.min(f, R0(1, t.h)); if (ho === "extern") { this.C(f, R0(0, "any"), d - 1); return f.A(0xfb, 27); }
    const cs = this.types.map((T, i) => i).filter(i => this.types[i].k !== "func" && this.duoi(i, t.h)); if (["any", "eq", "i31"].includes(t.h) && (!cs.length || this.R(3) === 0)) { this.C(f, "i", d - 1); return this.i31(f); }
    const h = this.chon(cs), T = this.types[h]; if (T.k === "struct") { if (this.macDinh(T) && this.R(3) === 0) return this.sDef(f, h); for (const x of T.fs) this.C(f, nen0(x.t), d - 1); return this.newS(f, h); }
    const n = this.R(5); if (this.macDinh(T) && this.R(3) === 0) { f.hang("i", n); return this.arrDef(f, h); } if (this.R(3) === 2) { this.C(f, nen0(T.fs[0].t), d - 1); f.hang("i", n); return f.A(0xfb, 6, ...u(h)).g("an_" + nen(T.fs[0].t), this.canon[h]); } for (let i = 0; i < n; i++) this.C(f, nen0(T.fs[0].t), d - 1); return this.fixed(f, h, n);
  }
  sDef(f, h) { return f.A(0xfb, 1, ...u(h)).g("al", this.canon[h], 8 + 8 * this.types[h].fs.length); }
  so(f, t) { const c = this.R(5); let v = c < 1 ? this.R(10) : c <= 2 ? -this.R(10) : c === 3 ? this.chon([0x7fffffff, 0x80000000, 0xffffffff, 0x40000000, 0x3fffffff, 0xc0000000, 255, 65535, 1 << 16]) : this.R(4294967296); v = BigInt(v); if (t === "l" && this.R(3) === 2) v = v << BigInt(this.R(40)) ^ BigInt(this.R(99));
    if (t === "f" && (BigInt.asUintN(31, v)) > 0x7f800000n) v &= 0x807fffffn; if (t === "d") { v = BigInt.asUintN(64, v << 31n); } return f.hang(t, v); }
  // quan sát một tham chiếu đang nằm trên ngăn xếp (kiểu tĩnh t) thành i32
  nhin(f, t, d) {
    if (this.ho(t.h) === "exn") return f.A(0xd1).B(mn("i32.eqz"));
    const c = [() => f.A(0xd1).B(mn("i32.eqz")), () => this.thu(f, t)], T = typeof t.h === "number" && (!t.n || this.R(14) === 13) ? this.types[t.h] : null, ch = !t.n || this.R(14) === 13;
    if (t.h === "i31" && ch) c.push(() => this.i31get(f)); if (t.h === "array" && ch || T?.k === "array") c.push(() => { f.A(0xfb, 15); this.khac0(f); f.B("@40 2 4"); });
    if (T?.k === "struct" && T.fs.length) c.push(() => { const i = this.R(T.fs.length); this.sget(f, t.h, i); this.veI(f, T.fs[i].t, d - 1); });
    if (T?.k === "array") c.push(() => { this.chiSo(f, d - 1); this.aget(f, t.h); this.veI(f, T.fs[0].t, d - 1); });
    if (["any", "eq", "i31", "struct", "array"].includes(t.h) || typeof t.h === "number" && this.types[t.h].k !== "func") c.push(() => { this.E(f, R0(1, "eq"), d - 1, t.h === "any" ? 1 : 0); if (t.h === "any") { f.A(0x1a, 0xd1).B("@26").B(mn("i32.eqz")); } else f.A(0xd3).B(mn("i32.eq")); });
    return this.chon(c)();
  }
  veI(f, t, d) { if (!la(t)) { const k = nen(t); if (k === "l") f.n("i32.wrap_i64"); if (k === "f") f.n("i32.reinterpret_f32"); if (k === "d") { f.n("i64.reinterpret_f64"); f.n("i32.wrap_i64"); } return f; } return d > 0 ? this.nhin(f, t, d) : f.A(0xd1).B(mn("i32.eqz")); }
  i31get(f) { const k = this.R(2); f.A(0xfb, 29 + k); this.khac0(f); return f.B(mn(k ? "i32.const 1 i32.shr_u" : "i32.const 1 i32.shr_s")); }
  dich(t) {                                                                                                // kiểu đích ngẫu nhiên cùng họ, để thử hoặc ép
    const ho = this.ho(t.h), cs = [...this.types.keys()].filter(i => (this.types[i].k === "func" ? "func" : "any") === ho); const ds = ho === "any" ? [...cs, "eq", "i31", "struct", "array", "any", "none"] : ho === "func" ? [...cs, "func", "nofunc"] : [ho]; return R0(this.R(2), this.chon(ds)); }
  thu(f, t, x = this.dich(t)) { f.A(0xfb, 20 + x.n, ...ht(x.h)); return f.g(`rt_${typeof x.h === "number" ? x.h : x.h}_${x.n}`); }
  ep(f, x) { f.A(0xfb, 22 + x.n, ...ht(x.h)); return f.g(`rc_${x.h}_${x.n}`); }
  sget(f, h, i) { const F = this.types[h].fs[i]; this.khac0(f); return this.moc(f, h, F.t, 2, u(i), `@${MA[({ i: "i32.load", l: "i64.load", f: "f32.load", d: "f64.load" })[nen(F.t)]]} 0 ${8 + 8 * i}`); }
  aget(f, h) { const t = this.types[h].fs[0].t; f.g("ag_" + nen(t)); return this.moc(f, h, t, 11, [], null); }
  moc(f, h, t, op, x, nap) { const k = PACK[t] ? 1 + this.R(2) : 0; f.A(0xfb, op + k, ...u(h), ...x); if (nap) f.B(nap); if (k === 1) f.B(mn(t === "b" ? "i32.extend8_s" : "i32.extend16_s")); if (k === 2) f.B(mn(`i32.const ${t === "b" ? 255 : 65535} i32.and`)); return f; }
  chiSo(f, d, m = 4) { if (d > 0 && this.R(3) === 2) { this.E(f, "i", d - 1); return f.hang("i", this.chon([1, 1, 3, 7])).n("i32.and"); } return f.hang("i", this.R(40) === 39 ? this.chon([-1, 41, 0x7fffffff]) : this.R(m)); }
  ghi(f, t) { if (t === "i") f.n("i64.extend_i32_u"); const v = f.vg ??= (() => { const i = f.bien("l"); f.loc[i].an = 1; return i; })(); f.dat(v).glay(1).hang("l", 7).n("i64.rotl").lay(v).n("i64.xor"); return f.gdat(1); }   // không bỏ phí số nào: trộn vào biến toàn cục g1
  soi(f, t) { if (this.ho(t.h) === "extern") f.A(0xfb, 26); f.hang("i", 3); f.b.push("@16 ob"); f.a.push(16, { ob: 1 }); return this.ghi(f, "l"); }   // băm cả cây dữ liệu của tham chiếu
  nemThe(f, g, d) { this.E(f, "i", d - 1); f.mo(4, "i"); this.doiSo(f, this.tags[g], d); f.A(8, ...u(g)).g("nx_" + g).nB(12, f.h); return f.dong(); }
  oMang(f, h, d) {                                                                                         // để lại [mảng, chỉ số]; phần lớn chỉ số lấy dư theo độ dài
    this.E(f, R0(this.R(20) === 19 ? 1 : 0, h), d); if (this.R(8) === 7) return this.chiSo(f, d); const v = f.bien(R0(1, h)); f.loc[v].an = 1; f.giu(v); this.E(f, "i", d); f.lay(v).A(0xfb, 15).g("nn").B("@40 2 4"); f.hang("i", 1).n("i32.or"); return f.n("i32.rem_u").hang("i", this.chon([0xffff, 0xffff, 1])).n("i32.and");
  }
  goi(f, F) { return f.B("@16 f" + F).dc(); }
  doiSo(f, ps, d) { for (const p of ps) this.E(f, p, d - 1); return f; }
  boTam(f, xs) { const t = xs.map(x => f.T(x)); for (let i = xs.length; i--;) f.bl(33, t[i]); return t; }
  // gọi: thẳng, qua tham chiếu, qua bảng. duoi: lời gọi đuôi
  goiKieu(f, t, d, duoi) {
    const fs = this.fns.map((F, i) => i).filter(i => this.fns[i].ty !== undefined && this.con(this.fns[i].rs[0], t)); if (!fs.length) return null; const i = this.chon(fs), F = this.fns[i], c = this.R(3), ty = F.ty;
    this.doiSo(f, F.ps, d);
    if (c === 0 || !this.co("fr") && c === 1) f.A(duoi ? 0x12 : 0x10, ...u(i)).B("@16 f" + i);
    else if (c === 1) { this.E(f, R0(this.R(20) === 19 ? 1 : 0, ty), d - 1); f.A(duoi ? 0x15 : 0x14, ...u(ty)); this.khac0(f); this.quaBang(f, ty); }
    else { const T = this.tabs.findIndex(x => this.ho(x.t.h) === "func"); const o = f.T("i"); if (this.R(8) === 7) this.chiSoBang(f, T, d - 1); else this.soBang(f, T, i); f.A(duoi ? 0x13 : 0x11, ...u(ty), ...u(T)).g("tg", T); f.g("nn"); if (!this.con(this.tabs[T].t, R0(1, ty))) f.bl(34, o).g(`rt_${ty}_0`).B(mn("i32.eqz if unreachable end")).bl(32, o); this.quaBang(f, ty); }
    if (duoi) f.B("@15"); else f.dc(); return F.rs[0];
  }
  quaBang(f, ty) { const T = this.types[ty]; return f.B("@40 2 4").B(`@17 ${T.ps.map(lt).join(" ")} : ${T.rs.map(lt).join(" ")}`); }
  soBang(f, T, i) { return this.tabs[T].l ? f.A(66, ...s(i)).B("@65 " + i) : f.hang("i", i); }
  chiSoBang(f, T, d) { if (!this.tabs[T].l) return this.chiSo(f, d, 3); if (d > 0 && this.R(3) === 2) { this.E(f, "l", d - 1); f.hang("l", 7).n("i64.and"); } else f.hang("l", this.R(24) === 23 ? this.chon([-1n, 1n << 32n, (1n << 32n) + 1n, 200n]) : this.R(4)); return f.g("w"); }
  diaChi(f, m, d) { const M = this.mems[m]; if (M.l) { if (d > 0 && this.R(2)) { this.E(f, "l", d - 1); return f.hang("l", this.chon([255, 65535])).n("i64.and"); } return f.hang("l", this.mep(m, 1)); } if (d > 0 && this.R(2)) { this.E(f, "i", d - 1); f.hang("i", this.chon([255, 65535])).n("i32.and"); } else f.hang("i", this.mep(m, 0)); return f.B(mn("i64.extend_i32_u")); }
  mep(m, l) { const c = this.R(24); return BigInt(c < 20 ? this.R(256) : c < 23 ? this.mems[m].p * 65536 - 1 - this.R(12) : l ? this.chon([-1n, 1n << 32n, 1n << 48n, 1n << 63n]) : this.chon([-1, 65535, 0x7fffffff])); }
  lech(m) { const c = this.R(24); return c < 16 ? 0n : c < 22 ? BigInt(this.R(300)) : c === 22 ? BigInt(65536 - this.R(9)) : this.mems[m].l ? this.chon([1n << 32n, (1n << 64n) - 1n, 1n << 63n]) : 0xffffffffn; }
  oNho(f, op, m, o, w) { const k = Number(MA[op]), al = this.R(2) ? 0 : Math.log2(w); f.A(k, ...(m ? [al | 64, ...u(m)] : [al]), ...u(o)); return `@${k}`; }
  soDai(f, l, d) { if (d > 0 && this.R(3) === 2) { this.E(f, l ? "l" : "i", d - 1); f.hang(l ? "l" : "i", 3).n(l ? "i64.and" : "i32.and"); } else f.hang(l ? "l" : "i", this.R(40) === 39 ? -1 : this.R(3) * this.R(9)); return f; }

  E(f, t, d, phai) {
    if (d <= 0) { const c = this.bienCo(f, t); if (c.length && this.R(2)) return f.lay(this.chon(c)); return la(t) ? this.min(f, t) : this.so(f, t); }
    if (la(t)) return this.ER(f, t, d);
    const c = [() => { const v = this.bienCo(f, t); return v.length ? f.lay(this.chon(v)) : this.so(f, t); }, () => this.so(f, t), () => { const g = this.gCo(t); return g.length ? f.glay(this.chon(g)) : this.so(f, t); }];
    const tr = [];                                                                                         // các cách riêng của WebAssembly đời mới, hay dùng hơn
    for (const [i, T] of this.types.entries()) if (T.k !== "func") T.fs.forEach((F, j) => { if (nen0(F.t) === t && (T.k === "struct" || !j)) tr.push(() => { if (T.k === "struct") { this.E(f, R0(this.R(20) === 19 ? 1 : 0, i), d - 1); this.sget(f, i, j); } else { this.oMang(f, i, d - 1); this.aget(f, i); } }); });
    if (tr.length) { const w = tr; c.push(() => this.chon(w)(), () => this.chon(w)()); }
    const gk = () => this.goiKieu(f, t, d) ?? this.so(f, t); c.push(gk, gk, gk, () => this.khoiE(f, t, d), () => this.khoiE(f, t, d), () => this.batE(f, t, d), () => this.nhanhE(f, t, d), () => this.nhanhE(f, t, d));
    const n = NAP.filter(x => x[1] === t); c.push(() => { const [op, , w] = this.chon(n), m = this.R(this.mems.length), o = this.lech(m); this.diaChi(f, m, d - 1); const B1 = this.oNho(f, op, m, o, w); f.B(`@66 ${BigInt.asIntN(64, o)} @65 ${w}`).g("ea", m).B(B1 + " 0 0"); });
    if (t === "i" || t === "l") {
      const p = t === "i" ? "i32." : "i64."; c.push(() => { this.E(f, t, d - 1); this.E(f, t, d - 1); f.n(p + this.chon(HAI.i)); }, () => { this.E(f, t, d - 1); f.n(p + this.chon(["clz", "ctz", "popcnt", "extend8_s", "extend16_s"])); });
    }
    if (t === "i") {
      const nr = () => { const r = R0(this.R(2), this.heapNgau()); this.E(f, r, d - 1); this.nhin(f, r, d - 1); };
      c.push(nr, nr, nr, () => { this.E(f, R0(0, "i31"), d - 1); this.i31get(f); }, () => { this.E(f, "l", d - 1); this.E(f, "l", d - 1); f.n("i64." + this.chon(HAI.so)); }, () => { this.E(f, "l", d - 1); f.n("i32.wrap_i64"); });
      if (this.co("eh")) c.push(() => { this.E(f, R0(1, "exn"), d - 1); f.A(0xd1).B(mn("i32.eqz")); });
      const T = this.R(this.tabs.length); c.push(() => { f.A(0xfc, 16, ...u(T)).g("tn", T); if (this.tabs[T].l) f.A(...[Number(MA["i32.wrap_i64"])]); });
    } else if (t === "l") {
      c.push(() => { this.E(f, "i", d - 1); f.n(this.chon(["i64.extend_i32_s", "i64.extend_i32_u"])); }, () => { this.E(f, "d", d - 1); f.n("i64.reinterpret_f64"); });
      c.push(() => { const m = this.R(this.mems.length); f.A(0x3f, ...u(m)); if (!this.mems[m].l) f.n2("i64.extend_i32_u"); f.B(`@65 ${8 * m} @53 0 ${B.MM} @66 16 @136`); });
      if (this.co("wide")) c.push(() => this.rongSo(f, d), () => this.rongSo(f, d));
    } else c.push(() => { this.E(f, t === "f" ? "i" : "l", d - 1); f.n(t === "f" ? "f32.reinterpret_i32" : "f64.reinterpret_i64"); this.boNan(f, t); }, () => { this.E(f, "i", d - 1); f.n(t === "f" ? "f32.convert_i32_s" : "f64.convert_i32_s"); });
    return this.chon(c)(), f;
  }
  boNan(f, t) { const v = f.bien(t); f.loc[v].an = 1; f.giu(v).lay(v).hang(t, 0).lay(v).lay(v); f.n(t === "f" ? "f32.eq" : "f64.eq"); f.A(27).B("@27"); const w = f.bien(t); f.loc[w].an = 1; f.dat(w); f.A(26).B("@26"); return f.lay(w); }   // NaN thì thành 0
  rongSo(f, d) {
    const k = this.R(4); if (k >= 2) { this.E(f, "l", d - 1); this.E(f, "l", d - 1); const [x, y] = [f.T("l"), f.T("l")]; f.bl(33, y).bl(33, x); f.A(0xfc, 19 + k, Number(MA["i64.xor"])); return f.bl(32, x).bl(32, y).B(mn("i64.mul")).bl(32, x).bl(32, y).g(k === 2 ? "mw_s" : "mw_u").B(mn("i64.xor")); }
    for (let i = 0; i < 4; i++) this.E(f, "l", d - 1); const [a, b, c, e] = this.boTam(f, ["l", "l", "l", "l"]), r = f.T("l"); f.A(0xfc, 19 + k, Number(MA["i64.xor"]));
    if (k === 0) f.bl(32, a).bl(32, c).B(mn("i64.add")).bl(34, r).bl(32, b).bl(32, e).B(mn("i64.add")).bl(32, r).bl(32, a).B(mn("i64.lt_u i64.extend_i32_u i64.add i64.xor")); else f.bl(32, a).bl(32, c).B(mn("i64.sub")).bl(32, b).bl(32, e).B(mn("i64.sub")).bl(32, a).bl(32, c).B(mn("i64.lt_u i64.extend_i32_u i64.sub i64.xor")); return f;
  }
  khoiE(f, t, d) {
    const c = this.R(3), l = this.nh("k");
    if (c === 0) { this.E(f, "i", d - 1); f.mo(4, l, t); this.E(f, t, d - 1); f.khac(); this.E(f, t, d - 1); return f.dong(); }
    if (c === 1) { f.mo(2, l, t); this.E(f, t, d - 1); this.E(f, "i", d - 1); f.nhay(13, l); f.A(26).B("@26"); if (d > 1) this.S(f, d - 2); this.E(f, t, d - 1); return f.dong(); }
    this.E(f, t, d - 1); this.E(f, t, d - 1); this.E(f, "i", d - 1); return f.A(...(la(t) ? [28, 1, ...vt(t)] : [27])).B(la(t) ? "@28 127" : "@27");
  }
  // rẽ nhánh theo tham chiếu: br_on_null, br_on_non_null, br_on_cast, br_on_cast_fail
  nhanhE(f, t, d) {
    const l = this.nh("n"), o = this.nh("o"), x = R0(1, this.heapNgau()), tam = f.T("i"), c = this.R(4);
    if (c === 0) { f.mo(2, o, t).mo(2, l); this.E(f, x, d - 1); f.nA(0xd5, l).bl(34, tam).B(mn("i32.eqz")).nB(13, l).bl(32, tam); this.nhin(f, R0(0, x.h), d - 1); f.nhay(13, l); this.E(f, t, d - 1); f.nhay(12, o); f.dong(); this.E(f, t, d - 1); return f.dong(); }
    if (c === 1) { f.mo(2, o, t).mo(2, l, R0(0, x.h)); this.E(f, x, d - 1); f.nA(0xd6, l).bl(34, tam).bl(32, tam).nB(13, l).B("@26"); this.E(f, t, d - 1); f.nhay(12, o); f.dong(); this.nhin(f, R0(0, x.h), d - 1); this.ghi(f, "i"); this.E(f, t, d - 1); return f.dong(); }
    let y = this.dich(x); if (!this.con(R0(0, y.h), x)) y = R0(this.R(2), x.h); const kia = R0(y.n ? 0 : x.n, x.h), nhay = c === 2 ? y : kia, roi = c === 2 ? kia : y;
    f.mo(2, o, t).mo(2, l, nhay); this.E(f, x, d - 1); f.A(0xfb, 22 + c, x.n | y.n << 1, ...u(f.sau(f.ca, l)), ...ht(x.h), ...ht(y.h)); f.bl(34, tam).bl(32, tam).g(`rt_${y.h}_${y.n}`); if (c === 3) f.B(mn("i32.eqz")); f.nB(13, l);
    this.nhin(f, roi, d - 1); this.ghi(f, "i"); this.E(f, t, d - 1); f.nhay(12, o); f.dong(); this.nhin(f, nhay, d - 1); this.ghi(f, "i"); this.E(f, t, d - 1); return f.dong();
  }
  batE(f, t, d) {
    if (!this.co("eh")) return this.khoiE(f, t, d);
    const o = this.nh("o"), h = this.nh("h"), tr = this.nh("t"), n = 1 + this.R(3), cs = Array.from({ length: n }, () => { const k = this.R(4), g = this.R(this.tags.length); return { k, g, l: this.nh("c"), ts: [...(k < 2 ? this.tags[g] : []), ...(k & 1 ? [R0(0, "exn")] : [])] }; }), cu = f.h;
    f.moA(2, o, t); for (const c of [...cs].reverse()) f.moA(2, c.l, c.ts); const m = cs.map(c => [c.k, ...(c.k < 2 ? u(c.g) : []), ...u(f.sau(f.ca, c.l))]); f.A(0x1f, ...vt(t), ...u(n), ...m.flat()); f.ca.push(tr); f.moB(2, o, t).moB(2, h); f.h = h;
    if (d > 1) this.S(f, d - 1); if (this.R(2)) { const c = this.chon(cs); this.nemThe(f, c.k < 2 ? c.g : this.R(this.tags.length), d); } this.E(f, t, d - 1); f.h = cu; f.dongA().nhay(12, o).dongB(); const X = f.T("i");
    for (const c of cs) {
      f.dongA(); f.B("@35 X").bl(33, X); if (c.k < 2) f.bl(32, X).B(`@40 2 0 @65 ${c.g} @70`); else f.B("@65 1"); f.moB(4, "i"); f.B("@65 0 @36 X");
      const vs = c.ts.map(x => { const v = f.bien(x); if (la(x) && x.h === "exn") f.loc[v].co = 1; return v; }); c.ts.forEach((x, i) => { f.bl(32, X); if (i < c.ts.length - (c.k & 1)) f.B(`@${MA[({ i: "i32.load", l: "i64.load", f: "f32.load", d: "f64.load" })[nen(x)]]} 0 ${8 + 8 * i}`); f.B("@33 " + vs[i]); }); for (let i = vs.length; i--;) f.A(33, ...u(vs[i]));
      if (this.R(5) === 4 && c.k & 1) { f.lay(vs[vs.length - 1]).A(0x0a).B("@36 X").nB(12, f.h); f.dongB(); vs.forEach(v => { f.loc[v].an = 1; }); continue; }
      if (d > 1) this.S(f, d - 2); this.E(f, t, d - 1); f.nhay(12, o); f.dongB(); vs.forEach(v => { f.loc[v].an = 1; });
    }
    f.dongA(); return f.nB(12, f.h).dongB();
  }
  ER(f, t, d) {
    const h = t.h, ho = this.ho(h), c = [() => { const v = this.bienCo(f, t); return v.length ? f.lay(this.chon(v)) : this.min(f, t); }, () => this.min(f, t)], tao = [];
    const g = this.gCo(t); if (g.length) c.push(() => f.glay(this.chon(g))); this.tabs.forEach((T, i) => { if (this.con(T.t, t)) c.push(() => { this.chiSoBang(f, i, d - 1); f.A(37, ...u(i)).g("tg", i); }); });
    if (this.R(12) === 11) if (!t.n && ho !== "exn") c.push(() => { this.E(f, R0(1, h), d - 1); f.A(0xd4); this.khac0(f); });
    if (ho === "any" && h !== "none") {
      if (["any", "eq", "i31"].includes(h)) tao.push(() => { this.E(f, "i", d - 1); this.i31(f); });
      for (const [i, T] of this.types.entries()) if (T.k !== "func" && this.duoi(i, h)) tao.push(() => this.tao(f, i, d));
      if (h === "any") c.push(() => { this.E(f, R0(t.n, "extern"), d - 1); f.A(0xfb, 26); });
    }
    if (h === "extern") tao.push(() => { this.E(f, R0(t.n, "any"), d - 1); f.A(0xfb, 27); });
    if (ho === "func" && h !== "nofunc") for (const [i, F] of this.fns.entries()) if (h === "func" || F.ty !== undefined && this.duoi(F.ty, h)) tao.push(() => this.refFn(f, i));
    if (tao.length) for (let i = 0; i < 4; i++) c.push(() => this.chon(tao)());
    if (ho === "exn") return this.chon(c)(), f;
    // ép xuống từ kiểu rộng hơn; phần lớn có thử trước cho khỏi bẫy
    if (ho !== "extern") c.push(() => { const r = R0(1, this.R(2) ? ho : this.rongHon(h)); if (this.R(16) === 15) { this.E(f, r, d - 1); return this.ep(f, t); } const v = f.bien(r); f.loc[v].an = 1; this.E(f, r, d - 1); f.giu(v); this.thu(f, r, t); f.mo(4, "i", t); f.lay(v); this.ep(f, t); f.khac(); this.min(f, t); f.dong(); });
    for (const [i, T] of this.types.entries()) if (T.k !== "func") T.fs.forEach((F, j) => { if (la(F.t) && this.con(F.t, t)) c.push(() => { if (T.k === "struct") { this.E(f, R0(this.R(20) === 19 ? 1 : 0, i), d - 1); this.sget(f, i, j); } else { this.oMang(f, i, d - 1); this.aget(f, i); } }); });
    c.push(() => this.khoiE(f, t, d), () => this.nhanhE(f, t, d), () => this.batE(f, t, d), () => this.goiKieu(f, t, d) ?? this.min(f, t), () => this.goiKieu(f, t, d) ?? this.min(f, t)); return this.chon(c)(), f;
  }
  rongHon(h) { if (typeof h !== "number") return h === "i31" || h === "struct" || h === "array" ? "eq" : h === "eq" ? "any" : h; const S = [...this.types.keys()].filter(i => i !== h && this.duoi(h, i)); return S.length ? this.chon(S) : this.types[h].k; }
  tao(f, h, d) {
    const T = this.types[h]; if (T.k === "struct") { if (this.macDinh(T) && this.R(4) === 0) return this.sDef(f, h); for (const x of T.fs) this.E(f, nen0(x.t), d - 1); return this.newS(f, h); }
    const e = T.fs[0].t, c = this.R(6), n = this.chon([1, 3, 0, 2, 5, 8, 17, 40, 300]);
    if (c === 0 && this.macDinh(T)) { f.hang("i", n); return this.arrDef(f, h); } if (c === 1 || c === 0) { const k = this.R(5); for (let i = 0; i < k; i++) this.E(f, nen0(e), d - 1); return this.fixed(f, h, k); }
    if (c === 2 && !la(e)) { const s = this.R(this.segs.length); this.chiSo(f, d - 1, 9); this.chiSo(f, d - 1, 6); return f.A(0xfb, 9, ...u(h), ...u(s)).g("and_" + e, B.SEGL + 8 * s, this.canon[h]); }
    if (c === 3 && la(e)) { const s = this.esegs.findIndex(x => this.con(x.t, e)); if (s >= 0) { this.chiSo(f, d - 1, 3); this.chiSo(f, d - 1, 3); return f.A(0xfb, 10, ...u(h), ...u(s)).g("and_r", B.ESEGL + 8 * s, this.canon[h]); } }
    this.E(f, nen0(e), d - 1); f.hang("i", n); return f.A(0xfb, 6, ...u(h)).g("an_" + nen(e), this.canon[h]);
  }
  // ---- câu lệnh
  S(f, d) {
    const n = this.R(d > 1 ? 4 : 3); for (let i = 0; i < n; i++) this.S1(f, d);
  }
  S1(f, d) {
    const nh = () => { const t = this.chon(["i", "i", "l"]); this.E(f, t, d); this.ghi(f, t); }, nr = () => { const r = R0(this.R(2), this.heapNgau()); this.E(f, r, d); if (["any", "extern"].includes(this.ho(r.h)) && this.R(2) === 0) return this.soi(f, r); this.nhin(f, r, d); this.ghi(f, "i"); };
    const c = [nh, nh, nr, nr, () => { const v = f.loc.map((_, i) => i).filter(i => !f.loc[i].an && !f.loc[i].co); if (!v.length) return; const i = this.chon(v); this.E(f, f.loc[i].t, d); f.dat(i); }, () => { const g = this.gs.map((_, i) => i).filter(i => i > 1 && this.gs[i].m); if (!g.length) return; const i = this.chon(g); this.E(f, this.gs[i].t, d); f.gdat(i); }];
    for (const [i, T] of this.types.entries()) if (T.k !== "func") {
      if (T.k === "struct") T.fs.forEach((F, j) => { if (F.m) c.push(() => { this.E(f, R0(this.R(20) === 19 ? 1 : 0, i), d); this.E(f, nen0(F.t), d - 1); f.A(0xfb, 5, ...u(i), ...u(j)).g("ss_" + nen(F.t), 8 + 8 * j); }); });
      else if (T.fs[0].m) c.push(() => this.ghiMang(f, i, T.fs[0].t, d), () => this.ghiMang(f, i, T.fs[0].t, d));
    }
    const goi = [...this.types.keys()].filter(i => this.types[i].fs?.some(F => PACK[F.t]));                   // đọc thẳng ô 8, 16 bit có dấu và không dấu
    if (goi.length) c.push(() => { const i = this.chon(goi), T = this.types[i]; if (T.k === "struct") { this.E(f, R0(0, i), d); this.sget(f, i, T.fs.findIndex(F => PACK[F.t])); } else { this.oMang(f, i, d); this.aget(f, i); } this.ghi(f, "i"); });
    c.push(() => { const [op, k, w] = this.chon(GHI), m = this.R(this.mems.length), o = this.lech(m); this.diaChi(f, m, d - 1); this.E(f, k, d - 1); const v = f.T(k); f.bl(33, v); const B1 = this.oNho(f, op, m, o, w); f.B(`@66 ${BigInt.asIntN(64, o)} @65 ${w}`).g("ea", m).bl(32, v).B(B1 + " 0 0"); });
    c.push(() => this.boNho(f, d), () => this.bang(f, d), () => this.bang(f, d));
    c.push(() => { this.E(f, "i", d - 1); f.mo(4, "i"); if (d > 0) this.S(f, d - 1); if (this.R(2)) { f.khac(); if (d > 0) this.S(f, d - 1); } f.dong(); });
    if (d > 0) c.push(() => this.lap(f, d), () => this.lap(f, d));
    if (this.co("eh")) c.push(() => this.nemThe(f, this.R(this.tags.length), d), () => { this.E(f, R0(1, "exn"), d - 1); const l = this.nh("n"), v = f.bien(R0(1, "exn")); f.loc[v].an = 1; f.dat(v); f.lay(v); f.A(0xd1).B(mn("i32.eqz")); f.A(...[Number(MA["i32.eqz"])]).B(mn("i32.eqz")); f.mo(4, l); f.lay(v).A(0x0a).B("@36 X").nB(12, f.h); f.dong(); });
    for (let z = 0; z < 2; z++) c.push(() => { this.E(f, "i", d - 1); f.mo(4, "i"); if (this.co("tail") && this.R(3) && this.duoiGoi(f, d)); else { this.E(f, f.rs[0], d - 1); f.A(15).B("@15"); } f.dong(); });
    this.chon(c)(); return f;
  }
  duoiGoi(f, d) { if (!this.fns.some(F => F.ty !== undefined && this.con(F.rs[0], f.rs[0]))) return false; const cu = f.h; f.h = f.h; this.goiKieu(f, f.rs[0], d, true); return true; }
  ghiMang(f, i, e, d) {
    const v = f.bien(R0(1, i)); f.loc[v].an = 1; this.E(f, R0(this.R(20) === 19 ? 1 : 0, i), d - 1); f.dat(v); this.ghiMang1(f, i, e, d, v); f.lay(v); return this.soi(f, R0(1, i));
  }
  ghiMang1(f, i, e, d, v) {
    const c = this.R(5) % 4, k = nen(e), m = this.R(4); f.lay(v); if (m === 3) this.chiSo(f, d - 1, 2); else if (m === 0) f.hang("i", 0); else { this.E(f, "i", d - 1); f.lay(v).A(0xfb, 15).g("nn").B("@40 2 4").hang("i", 1).n("i32.or").n("i32.rem_u").hang("i", 3).n("i32.and"); }
    if (c === 0) { this.E(f, nen0(e), d - 1); return f.A(0xfb, 14, ...u(i)).g("as_" + k); }
    if (c === 1) { this.E(f, nen0(e), d - 1); this.chiSo(f, d - 1); return f.A(0xfb, 16, ...u(i)).g("afl_" + k); }
    if (c === 2) { const ng = [...this.types.keys()].filter(j => this.types[j].k === "array" && (la(e) ? la(this.types[j].fs[0].t) && this.con(this.types[j].fs[0].t, e) : this.types[j].fs[0].t === e)), j = this.chon(ng); this.oMang(f, j, d - 1); this.chiSo(f, d - 1, 3); return f.A(0xfb, 17, ...u(i), ...u(j)).g("acp"); }
    if (la(e)) { const s = this.esegs.findIndex(x => this.con(x.t, e)); if (s < 0) { this.E(f, nen0(e), d - 1); return f.A(0xfb, 14, ...u(i)).g("as_" + k); } this.chiSo(f, d - 1, 3); this.chiSo(f, d - 1, 3); return f.A(0xfb, 19, ...u(i), ...u(s)).g("aid_r", B.ESEGL + 8 * s); }
    const s = this.R(this.segs.length); this.chiSo(f, d - 1, 9); this.chiSo(f, d - 1); return f.A(0xfb, 18, ...u(i), ...u(s)).g("aid_" + e, B.SEGL + 8 * s);
  }
  boNho(f, d) {
    const m = this.R(this.mems.length), c = this.R(6) % 5, M = this.mems[m]; if (c === 0) { this.diaChi(f, m, d - 1); this.E(f, "i", d - 1); this.soDai(f, M.l, d - 1); if (!M.l) f.B(mn("i64.extend_i32_u")); return f.A(0xfc, 11, ...u(m)).g("mfl", m); }
    if (c === 1) { const n = this.R(this.mems.length), l = M.l && this.mems[n].l; this.diaChi(f, m, d - 1); this.diaChi(f, n, d - 1); this.soDai(f, l, d - 1); if (!l) f.B(mn("i64.extend_i32_u")); return f.A(0xfc, 10, ...u(m), ...u(n)).g("mcp", m, n); }
    if (c === 2) { const s = this.R(this.segs.length); this.diaChi(f, m, d - 1); this.chiSo(f, d - 1, 9); this.chiSo(f, d - 1, 9); return f.A(0xfc, 8, ...u(s), ...u(m)).g("min", m, B.SEGL + 8 * s); }
    if (c === 3) { const v = f.bien("l"); f.loc[v].an = 1; f.hang(M.l ? "l" : "i", this.chon([1, 0, 2, -1])); if (!M.l) f.B(mn("i64.extend_i32_u")); f.A(0x40, ...u(m)); if (!M.l) f.n2("i64.extend_i32_s"); f.g("mgr", m).dat(v); f.lay(v); return this.ghi(f, "l"); }
    const s = this.R(this.segs.length); if (this.R(3) === 2) return f.A(0xfc, 9, ...u(s)).B(`@65 0 @65 0 @54 2 ${B.SEGL + 8 * s + 4}`); return f;
  }
  bang(f, d) {
    const T = this.R(this.tabs.length), t = this.tabs[T], c = this.R(6), n = () => { this.soDai(f, t.l, d - 1); if (t.l) f.g("w"); };
    if (c === 0) { this.chiSoBang(f, T, d - 1); this.E(f, t.t, d - 1); return f.A(38, ...u(T)).B("@65 1").g("tfl", T); }
    if (c === 1) { this.E(f, t.t, d - 1); n(); f.A(0xfc, 15, ...u(T)).g("tgr", T); if (t.l) f.A(Number(MA["i32.wrap_i64"])); const v = f.bien("i"); f.loc[v].an = 1; f.dat(v); f.lay(v); return this.ghi(f, "i"); }
    if (c === 2) { this.chiSoBang(f, T, d - 1); this.E(f, t.t, d - 1); n(); return f.A(0xfc, 17, ...u(T)).g("tfl", T); }
    if (c === 3) { const ns = this.tabs.map((_, i) => i).filter(i => this.con(this.tabs[i].t, t.t)), S = this.chon(ns), l = t.l && this.tabs[S].l; this.chiSoBang(f, T, d - 1); this.chiSoBang(f, S, d - 1); this.soDai(f, l, d - 1); if (l) f.g("w"); return f.A(0xfc, 14, ...u(T), ...u(S)).g("tcp", T, S); }
    const s = this.esegs.findIndex(x => this.con(x.t, t.t)); if (s < 0) return f; if (c === 5) { if (this.R(3) === 2) f.A(0xfc, 13, ...u(s)).B(`@65 0 @65 0 @54 2 ${B.ESEGL + 8 * s + 4}`); return f; }
    this.chiSoBang(f, T, d - 1); this.chiSo(f, d - 1, 3); this.chiSo(f, d - 1, 3); return f.A(0xfc, 12, ...u(s), ...u(T)).g("tin", T, B.ESEGL + 8 * s);
  }
  xang(f) { f.glay(0).hang("i", 1).n("i32.sub"); const v = f.vx ??= (() => { const i = f.bien("i"); f.loc[i].an = 1; return i; })(); f.giu(v).gdat(0).lay(v).hang("i", 0).n("i32.le_s"); f.mo(4, "i"); this.min(f, f.rs[0]); f.A(15).B("@15"); return f.dong(); }
  lap(f, d) { const l = this.nh("l"), v = f.bien("i"); f.loc[v].co = 1; f.hang("i", this.chon([2, 1, 3, 5, 12, 100, 1000])).dat(v); f.mo(3, l); this.xang(f); this.S(f, d - 1); this.S1(f, d - 1); f.lay(v).hang("i", 1).n("i32.sub").giu(v).hang("i", 0).n("i32.gt_s"); f.nhay(13, l); return f.dong(); }
}
// ---- cả mô-đun
Sinh.prototype.sinh = function () {
  this.sinhKieu(); const D = 3;
  this.types.forEach((T, i) => { if (T.k === "func") this.fns.push({ ty: i, ps: T.ps, rs: T.rs }); }); for (let i = 1 + this.R(3); i--;) { const T = this.R(this.types.length); if (this.types[T].k === "func") this.fns.push({ ty: T, ps: this.types[T].ps, rs: this.types[T].rs }); }
  if (!this.fns.length) { const d = this.types.length; this.types.push({ k: "func", ps: ["i"], rs: ["l"], fin: true }); this.nhom.push([d, d + 1]); this.tinhCanon(); this.fns.push({ ty: d, ps: ["i"], rs: ["l"] }); }
  const byte = n => Array.from({ length: n }, () => this.R(256)), init = this.init = new Khoi(this);
  for (let i = 1 + this.R(3); i--;) this.segs.push(byte(32 - this.R(33)));
  this.mems.push({ l: this.co("m64") && this.R(2) === 1, p: 1, x: 1 + this.R(3) }); if (this.co("mm")) for (let i = this.R(3); i--;) this.mems.push({ l: this.co("m64") && this.R(2) === 1, p: 1, x: 1 + this.R(3) });
  for (const M of this.mems) M.d = Array.from({ length: 256 }, () => 1 + this.R(255));
  if (this.co("eh")) { this.tags.push([]); if (this.R(2)) this.tags.push([]); for (let i = this.R(3); i--;) this.tags.push(Array.from({ length: 1 + this.R(2) }, () => { const c = this.R(5); return c < 2 ? "i" : c === 2 ? "l" : c === 3 ? "d" : this.kieuR(this.types.length, this.types.length); })); }
  const hang = (t, d) => { const f = new Khoi(this); this.C(f, t, d); init.b.push(...f.b); return f.a; };
  this.gs.push({ t: "i", m: 1, a: [65, 0, 11] }); init.B("@65 0 @36 g0"); this.gs.push({ t: "l", m: 1, a: [66, 0, 11] }); init.B("@66 0 @36 g1");
  for (let i = 2 + this.R(6); i--;) { const c = this.R(6), t = c === 0 ? "i" : c === 1 ? "l" : this.kieuR(this.types.length, this.types.length), m = this.R(2) ? 0 : 1; const a = hang(t, 2); init.B("@36 g" + this.gs.length); this.gs.push({ t, m, a: [...a, 11] }); }
  // bảng 0: hàm; bảng 1: kiểu bất kỳ; bảng 2 (nếu có) đúng một kiểu hàm
  const bang = (t, n, x) => { const T = this.tabs.length, l = this.co("t64") && this.R(3) === 2; this.tabs.push({ t, l, n, x }); init.B(`@65 0 @65 ${n} @54 2 ${B.TM + 8 * T} @65 0 @65 ${x} @54 2 ${B.TM + 8 * T + 4}`); return T; };
  bang(R0(1, "func"), this.fns.length + 2, this.fns.length + 2 + this.R(9)); this.fns.forEach((_, i) => init.B(`@65 0 @65 ${B.FN + 8 * i} @54 2 ${B.TAB + 4 * i}`));
  let t = this.kieuR(this.types.length, this.types.length); if (t.n === 1 || !this.co("tinit")) bang(R0(1, t.h), 8 - this.R(9), 9 + this.R(30)); else { const n = 8 - this.R(9); const f = new Khoi(this), gs = this.gs; this.gs = []; this.C(f, t, 2); this.gs = gs; const T = bang(t, n, 9 + this.R(30)); this.tabs[T].a = [...f.a, 11]; init.b.push(...f.b); const v = init.T("i"); init.bl(33, v).B("@65 0").bl(32, v).B("@65 " + n).g("tfl", T); }
  for (let i = 1 + this.R(3); i--;) { const t = i ? this.kieuR(this.types.length, this.types.length) : this.tabs[1].t, n = this.R(5), E = this.esegs.length, xs = []; for (let j = 0; j < n; j++) { init.B("@65 0"); xs.push([...hang(t, 1), 11]); init.B(`@54 2 ${B.ESEG + 256 * E + 4 * j}`); } init.B(`@65 0 @65 ${B.ESEG + 256 * E} @54 2 ${B.ESEGL + 8 * E} @65 0 @65 ${n} @54 2 ${B.ESEGL + 8 * E + 4}`); this.esegs.push({ t, xs }); }
  // thân hàm
  const than = (ps, rs, viet) => { const f = new Khoi(this, ps); f.rs = rs; f.moB(2, "fx"); viet(f); f.B("@15").dongB(); if (lt(rs[0]) === 126) f.B("@66 0"); else f.B({ 127: "@65 0", 125: "@67 0", 124: "@68 0" }[lt(rs[0])]); return f; };
  const khoiDau = f => { for (let i = this.R(4); i--;) { const c = this.R(6), t = c === 0 ? "i" : c === 1 ? "l" : this.kieuR(this.types.length, this.types.length), v = f.bien(t); f.loc[v].an = 1; if (!t.n || this.R(2)) { this.E(f, t, 1); f.dat(v); } f.loc[v].an = 0; } };
  for (const F of this.fns) F.f = than(F.ps, F.rs, f => { this.xang(f); khoiDau(f); this.S(f, D - 1); this.E(f, F.rs[0], D - 1); });
  this.ks = []; const nk = 1 + this.R(8); for (let i = 0; i < nk; i++) this.ks.push(than([], ["l"], f => { f.hang("i", 600).gdat(0); khoiDau(f); this.S(f, D); if (this.co("eh") && this.R(2)) this.batE(f, "l", D); else { this.S(f, D); this.E(f, "l", D); } }));
  this.ob = than([R0(1, "any"), "i"], ["l"], f => this.quanSat(f)); this.ks.push(than([], ["l"], f => this.tongKet(f)));
  return this;
};
Sinh.prototype.tron = function (f, h) { const v = f.vt ??= f.bien("l"); f.dat(v); return f.lay(h).hang("l", 5).n("i64.rotl").lay(v).n("i64.xor").hang("l", 0x9e3779b97f4a7c15n).n("i64.mul").dat(h); };
Sinh.prototype.ghepGiaTri = function (f, t, sau, h) {                                                       // giá trị kiểu t đang trên ngăn xếp -> trộn vào h
  if (!la(t)) { const k = nen(t); if (k === "f") f.n("i32.reinterpret_f32"); if (k === "d") f.n("i64.reinterpret_f64"); if (k === "i" || k === "f") f.n("i64.extend_i32_s"); }
  else { const ho = this.ho(t.h); if (ho === "any") sau(); else if (ho === "extern") { f.A(0xfb, 26); sau(); } else { f.A(0xd1).B(mn("i32.eqz")); f.n("i64.extend_i32_u"); } }
  return this.tron(f, h);
};
Sinh.prototype.quanSat = function (f) {                                                                     // ob(x, sâu): băm cả cây dữ liệu
  const h = f.bien("l"), tra = v => { f.mo(4, "i"); v(); f.A(15).B("@15"); f.dong(); }, sau = () => { f.lay(1).hang("i", 1).n("i32.sub"); f.b.push("@16 ob"); f.a.push(16, { ob: 1 }); };
  f.lay(0).A(0xd1).B(mn("i32.eqz")); tra(() => f.hang("l", 1)); f.lay(1).n("i32.eqz"); tra(() => f.hang("l", 2));
  f.lay(0); this.thu(f, R0(1, "any"), R0(0, "i31")); tra(() => { f.lay(0); this.ep(f, R0(0, "i31")); f.A(0xfb, 29).g("nn").B(mn("i32.const 1 i32.shr_s")); f.n("i64.extend_i32_s"); });
  const da = new Set(); for (let i = this.types.length; i--;) {
    const T = this.types[i]; if (T.k === "func" || da.has(this.canon[i])) continue; da.add(this.canon[i]); const v = f.bien(R0(1, i));
    f.lay(0); this.thu(f, R0(1, "any"), R0(0, i)); tra(() => {
      f.lay(0); this.ep(f, R0(1, i)); f.dat(v); f.hang("l", this.canon[i] + 3).dat(h);
      if (T.k === "struct") T.fs.forEach((F, j) => { f.lay(v); this.sget0(f, i, j); this.ghepGiaTri(f, F.t, sau, h); });
      else { f.lay(v).A(0xfb, 15).g("nn").B("@40 2 4"); const n = f.vn ??= f.bien("i"); f.giu(n); f.n("i64.extend_i32_u"); this.tron(f, h); for (const j of [0, 1, 2, 3, 7]) { f.lay(n).hang("i", j).n("i32.gt_u"); f.mo(4, "i"); f.lay(v).hang("i", j).g("ag_" + nen(T.fs[0].t)); this.moc0(f, i, T.fs[0].t, 11, [], null); this.ghepGiaTri(f, T.fs[0].t, sau, h); f.dong(); } f.lay(n); f.mo(4, "i"); f.lay(v).lay(n).hang("i", 1).n("i32.sub").g("ag_" + nen(T.fs[0].t)); this.moc0(f, i, T.fs[0].t, 11, [], null); this.ghepGiaTri(f, T.fs[0].t, sau, h); f.dong(); }
      f.lay(h); });
  }
  return f.hang("l", 7);
};
Sinh.prototype.sget0 = function (f, h, i) { const R = this.R; this.R = () => 1; this.sget(f, h, i); this.R = R; };       // luôn đọc không dấu
Sinh.prototype.moc0 = function (...a) { const R = this.R; this.R = () => 1; this.moc(...a); this.R = R; };
Sinh.prototype.tongKet = function (f) {                                                                     // băm trạng thái cuối: biến toàn cục, bảng, bộ nhớ
  const h = f.bien("l"), i = f.bien("i"), sau = () => { f.hang("i", 3); f.b.push("@16 ob"); f.a.push(16, { ob: 1 }); };
  this.gs.forEach((g, j) => { if (!j) return; f.glay(j); this.ghepGiaTri(f, g.t, sau, h); });
  this.tabs.forEach((T, j) => { for (let k = 0; k < 12; k++) { f.A(0xfc, 16, ...u(j)).g("tn", j); if (T.l) f.A(Number(MA["i32.wrap_i64"])); f.hang("i", k).n("i32.gt_u"); f.mo(4, "i"); this.soBang(f, j, k); f.A(37, ...u(j)).g("tg", j); this.ghepGiaTri(f, T.t, sau, h); f.dong(); } });
  this.mems.forEach((M, j) => { for (const [o, n] of [[0n, 40], [65536n - 40n, 5]]) { const l = this.nh("l"); f.hang("i", n - 1).dat(i).mo(3, l); f.lay(i).hang("i", 8).n("i32.mul").n("i64.extend_i32_u"); if (!M.l) f.A(Number(MA["i32.wrap_i64"])); this.oNho(f, "i64.load", j, o, 1); f.B(`@66 ${o} @65 8`).g("ea", j).B("@41 0 0"); this.tron(f, h); f.lay(i).hang("i", 1).n("i32.sub").giu(i).hang("i", -1).n("i32.gt_s"); f.nhay(13, l); f.dong(); } });
  return f.lay(h);
};
Sinh.prototype.banA = function () {
  const nU = this.fns.length, nK = this.ks.length, ob = nU + nK, vec = xs => [...u(xs.length), ...xs.flat()], sec = (id, xs) => [id, ...u(xs.length), ...xs], ten = t => [...u(t.length), ...Buffer.from(t)];
  const def = T => { const c = T.k === "func" ? [0x60, ...vec(T.ps.map(vt)), ...vec(T.rs.map(vt))] : T.k === "struct" ? [0x5f, ...vec(T.fs.map(f => [...vt(f.t), f.m]))] : [0x5e, ...vt(T.fs[0].t), T.fs[0].m]; return T.sup === undefined && T.fin ? c : [T.fin ? 0x4f : 0x50, ...(T.sup === undefined ? [0] : [1, ...u(T.sup)]), ...c]; };
  const kL = this.kf([], ["l"]), kO = this.kf([R0(1, "any"), "i"], ["l"]), kT = this.tags.map(g => this.kf(g, []));
  const F = [...this.fns.map(x => x.f), ...this.ks, this.ob], sua = f => { f.a = f.a.flatMap(x => typeof x === "object" ? u(ob) : [x]); return f.thanA(); }, code = F.map(sua);
  const han = (x, n, m) => [(x ? 4 : 0) | 1, ...u(n), ...u(m)], S = [];
  S.push(...sec(1, vec([...this.nhom.map(([a, b]) => b - a === 1 ? def(this.types[a]) : [0x4e, ...vec(this.types.slice(a, b).map(def))]), ...this.them.map(x => def({ k: "func", ps: x.ps, rs: x.rs, fin: true }))])));
  S.push(...sec(3, vec([...this.fns.map(x => u(x.ty)), ...this.ks.map(() => u(kL)), u(kO)])));
  S.push(...sec(4, vec(this.tabs.map(T => T.a ? [0x40, 0, ...vt(T.t), ...han(T.l, T.n, T.x), ...T.a] : [...vt(T.t), ...han(T.l, T.n, T.x)]))));
  S.push(...sec(5, vec(this.mems.map(M => han(M.l, M.p, M.x))))); if (this.tags.length) S.push(...sec(13, vec(kT.map(k => [0, ...u(k)]))));
  S.push(...sec(6, vec(this.gs.map(g => [...vt(g.t), g.m, ...g.a]))));
  S.push(...sec(7, vec(this.ks.map((_, i) => [...ten(i === nK - 1 ? "m" : "k" + i), 0, ...u(nU + i)]))));
  const T0 = this.tabs[0].l; S.push(...sec(9, vec([...this.esegs.map(e => [5, ...vt(e.t), ...vec(e.xs)]), [0, ...(T0 ? [66] : [65]), 0, 11, ...vec(this.fns.map((_, i) => u(i)))]])));
  S.push(...sec(12, u(this.segs.length + this.mems.length)), ...sec(10, vec(code)), ...sec(11, vec([...this.segs.map(d => [1, ...vec(d.map(x => [x]))]), ...this.mems.map((M, i) => [2, ...u(i), M.l ? 66 : 65, 0, 11, ...vec(M.d.map(x => [x]))])])));
  return Buffer.from([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0, ...S]);
};
Sinh.prototype.banB = function () {                                                                         // chữ @_x 2.0
  const r = [`@0:4 ${this.fns.length} ${this.fns.length} 112`, `@0:5 ${B.TRANG} ${B.TRANG}`, `@0:6 127 1 ${B.HEAP} hp`, "@0:6 127 1 0 X", "@0:6 127 1 0 het"], N = [], w32 = x => [0, 8, 16, 24].map(k => Number(BigInt(x) >> BigInt(k) & 255n));
  this.gs.forEach((g, i) => r.push(`@0:6 ${lt(g.t)} 1 0 g${i}`)); this.can("nn");
  const ham = (ten, ps, rs, f) => N.push(`@0:1 ${ten} ${ps.map(lt).join(" ")} : ${rs.map(lt).join(" ")}\n${f.thanB()}\n@11`);
  this.fns.forEach((F, i) => ham("-f" + i, F.ps, F.rs, F.f)); this.ks.forEach((f, i) => { const t = i === this.ks.length - 1 ? "m" : "k" + i; ham("-r" + t, [], ["l"], f); N.push(`@0:1 ${t} : 126\n@0:2 126\n@16 r${t} @33 0 @35 X @4 @65 0 @36 X @0 @11 @32 0 @11`); }); ham("-ob", [R0(1, "any"), "i"], ["l"], this.ob);
  ham("-dau", [], [], this.init); N.push("@0:1 hetCho : 127\n@35 het @11");
  for (const [t, [ps, rs, th]] of this.phuB) N.push(`@0:1 -${t} ${ps.join(" ")} : ${rs}\n${th.startsWith("@0:2") ? th.slice(0, th.indexOf("\n") + 1) + mn(th.slice(th.indexOf("\n") + 1)) : mn(th)}\n@11`);
  const q = []; this.types.forEach((T, i) => { let m = { struct: 1n << 60n, array: 1n << 61n, func: 1n << 62n }[T.k]; for (const c of this.sup[i]) m |= 1n << BigInt(c); if (this.canon[i] === i) q.push(`@0:11 ${B.MASK + 8 * i} ${w32(m & 0xffffffffn).join(" ")} ${w32(m >> 32n).join(" ")}`); });
  this.fns.forEach((F, i) => q.push(`@0:11 ${B.FN + 8 * i} ${w32(this.canon[F.ty]).join(" ")} ${w32(i).join(" ")}`)); this.segs.forEach((d, i) => { q.push(`@0:11 ${B.SEGL + 8 * i} ${w32(B.SEG + 64 * i).join(" ")} ${w32(d.length).join(" ")}`); if (d.length) q.push(`@0:11 ${B.SEG + 64 * i} ${d.join(" ")}`); });
  this.mems.forEach((M, i) => { q.push(`@0:11 ${B.MM + 8 * i} ${w32(M.p * 65536).join(" ")} ${w32(M.x).join(" ")}`, `@0:11 ${B.MEM + i * B.MCAP * 65536} ${M.d.join(" ")}`); });
  return [...r, ...N, "@0:8 dau", `@0:9 0 ${this.fns.map((_, i) => "f" + i).join(" ")}`, ...q].join("\n") + "\n";
};
function lam(day, bo) { const S = new Sinh(day, bo).sinh(), A = S.banA(), chu = S.banB(); return { S, A, chu, B: Buffer.from(assemble(chu).bytes ?? assemble(chu)) }; }
function dayNgau(hat, dai = 20000) { const r = rngDay(hat * 2654435761 + 7); return Array.from({ length: dai }, r); }
Khoi.prototype.n2 = function (ten) { return this.A(Number(MA[ten])); };                                      // chỉ bản A
const nen0 = t => PACK[t] ? "i" : t;
module.exports = { Sinh, Khoi, rngDay, R0, la, nen0, lam, dayNgau };
if (require.main === module) {
  const [dir, hat, n, bo = ""] = process.argv.slice(2); fs.mkdirSync(dir + "/a", { recursive: true }); fs.mkdirSync(dir + "/b", { recursive: true });
  for (let i = 0; i < +n; i++) { const k = String(+hat + i).padStart(8, "0"), r = lam(dayNgau(+hat + i), bo.split(",").filter(Boolean)); fs.writeFileSync(`${dir}/a/${k}.wasm`, r.A); fs.writeFileSync(`${dir}/b/${k}.wasm`, r.B); if (process.env.CHU) fs.writeFileSync(`${dir}/b/${k}.lenh`, r.chu); }
}
