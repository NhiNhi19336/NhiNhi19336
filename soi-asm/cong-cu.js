// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Gọi trình ghép và trình đọc ngược. Mỗi lệnh nằm trong một ô cỡ cố định nên một lệnh hỏng không làm lệch lệnh sau.
//   doc(máy, chip, byte) -> [{n: độ dài, t: chữ} | null]      ghep(máy, chip, [chữ]) -> [Buffer | chuỗi báo lỗi]
"use strict";
const cp = require("child_process"), fs = require("fs"), os = require("os"), path = require("path");
const A = process.env.ASM || os.homedir() + "/a", B = A + "/bo/bin/", ENV = { ...process.env, LD_LIBRARY_PATH: A + "/bo/lib", LC_ALL: "C" };
const RVA = fs.existsSync(A + "/rva") ? fs.readFileSync(A + "/rva", "latin1").trim() : "";
const MA = fs.existsSync(A + "/ma64") ? fs.readFileSync(A + "/ma64", "latin1") : "armv9.6-a";
const RV = "rv64gcvb_zicbom_zicbop_zicboz_zicond_zimop_zihintpause_zihintntl_zawrs_zacas_zabha_zfh_zfa_zfbfmin_zbc_zbkb_zbkc_zbkx_zknd_zkne_zknh_zksed_zksh_zvbb_zvbc_zvkg_zvkned_zvknhb_zvksed_zvksh_zvfbfmin_zvfbfwma_zvfh_zcb_zcmop_h_svinval";
const CHIP = {
  arm64: { o: 4, elf: 183, dem: "1f2003d5", gas: ["aarch64-conda-linux-gnu-as", "-march=" + MA], god: ["aarch64-conda-linux-gnu-objdump"], la: ["-triple=aarch64", "-mattr=+all"], ld: ["--mattr=+all"], dau: ".text" },
  riscv64: { o: 4, elf: 243, dem: "13000000", gas: ["riscv64-conda-linux-gnu-as", "-march=" + RV], god: ["riscv64-conda-linux-gnu-objdump", "-M", "max"], la: ["-triple=riscv64", "-mattr=" + RVA], ld: ["--mattr=" + RVA], dau: ".option norelax" },
  x86: { o: 16, elf: 62, dem: "90", gas: ["x86_64-conda-linux-gnu-as", "-mindex-reg"], god: ["x86_64-conda-linux-gnu-objdump", "-M", "suffix"], la: ["-triple=x86_64"], ld: [], dau: ".text" },
};
let dem = 0; const TAM = fs.mkdtempSync(os.tmpdir() + "/soi-asm-"); process.on("exit", () => fs.rmSync(TAM, { recursive: true, force: true }));
const tam = d => `${TAM}/${dem++}${d}`;
const sh = (c, a) => new Promise(r => cp.execFile(c, a, { env: ENV, maxBuffer: 1 << 30, encoding: "latin1", timeout: 100000 }, (e, out, err) => r({ ma: e ? e.signal || e.code : 0, out, err })));
// tệp ELF nhỏ nhất đủ cho objdump: một phần .text, mỗi ô một nhãn để đọc hỏng thì ô sau bắt lại nhịp
function elf(chip, code, o) {
  const C = CHIP[chip], n = code.length / o, sym = Buffer.alloc(24 * (n + (chip === "x86" ? 1 : 2))), str = Buffer.from("\0" + "$x\0" + "s\0"), ten = Buffer.from("\0.text\0.symtab\0.strtab\0");
  let k = 1; const them = (name, info, v) => { const p = 24 * k++; sym.writeUInt32LE(name, p); sym[p + 4] = info; sym.writeUInt16LE(1, p + 6); sym.writeBigUInt64LE(BigInt(v), p + 8); };
  if (chip !== "x86") them(1, 0, 0); for (let i = 0; i < n; i++) them(4, 2, i * o);
  const all = Buffer.concat([str, ten]), h = Buffer.alloc(64), S = Buffer.alloc(64 * 5), a = 64, b = a + code.length, c = b + sym.length;
  h.write("\x7fELF\x02\x01\x01", "latin1"); h.writeUInt16LE(1, 16); h.writeUInt16LE(C.elf, 18); h.writeUInt32LE(1, 20); h.writeBigUInt64LE(BigInt(c + all.length), 40); if (chip === "riscv64") h.writeUInt32LE(5, 48); h.writeUInt16LE(64, 52); h.writeUInt16LE(64, 58); h.writeUInt16LE(5, 60); h.writeUInt16LE(4, 62);
  const sec = (i, name, type, fl, off, size, link, info, ent) => { const p = 64 * i; S.writeUInt32LE(name, p); S.writeUInt32LE(type, p + 4); S.writeBigUInt64LE(BigInt(fl), p + 8); S.writeBigUInt64LE(BigInt(off), p + 24); S.writeBigUInt64LE(BigInt(size), p + 32); S.writeUInt32LE(link, p + 40); S.writeUInt32LE(info, p + 44); S.writeBigUInt64LE(1n, p + 48); S.writeBigUInt64LE(BigInt(ent), p + 56); };
  sec(1, 1, 1, 6, a, code.length, 0, 0, 0); sec(2, 7, 2, 0, b, sym.length, 3, k, 24); sec(3, 0, 3, 0, c, str.length, 0, 0, 0); sec(4, 0, 3, 0, c + str.length, ten.length, 0, 0, 0);
  return Buffer.concat([h, code, sym, all, S]);
}
function textCua(f) {
  const b = fs.readFileSync(f), q = p => Number(b.readBigUInt64LE(p)), S = q(40), n = b.readUInt16LE(60), T = q(S + 64 * b.readUInt16LE(62) + 24);
  for (let i = 0; i < n; i++) { const p = S + 64 * i, t = T + b.readUInt32LE(p); if (b.toString("latin1", t, t + 6) === ".text\0") return b.subarray(q(p + 24), q(p + 24) + q(p + 32)); }
}
const HONG = /\(bad\)|<unknown>|\.inst|\bundefined\b|\.word|\.insn|\.short|\.4byte|\.byte/;
// chữ về một kiểu: bỏ chú thích, dấu cách thừa; đích nhảy và nhãn viết thành .+N tính từ chính lệnh đó để ghép lại được
const sach = t => t.replace(/\s+(\/\/|;|# ).*$/, "").replace(/\s+/g, " ").trim();
const NHAY = { x86: /^((?:\S+ )*?(?:j(?!mpabs)\w+|call\w*|loop\w*|xbegin\w*)(?:,p[nt])? )()(?:0x)?([0-9a-f]+)(?: <.*>)?$/, arm64: /^((?:b|bl|b\.\w+|bc\.\w+|cbn?z|cb[bh]?(?:gt|ge|hi|hs|eq|ne|lt|le|lo|ls)|tbn?z|adr|ldr|ldrsw|prfm|(?:aut|ret)i?a?[ab]?a?sppc) (?:[^[]*, )?)#?(-?)(?:0x)?([0-9a-f]+)$/, riscv64: /^((?:c\.)?(?:j|jal|b(?:eq|ne|lt|ge|gt|le)u?z?) (?:.*, ?)?)(-?)(?:0x)?([0-9a-f]+)$/ };
const dich = (chip, t, a) => { const m = / <[^>]*>$/.test(t) && chip !== "x86" ? /^(.*?[ ,])()#?(?:0x)?([0-9a-f]+) <[^>]*>$/.exec(t) : NHAY[chip].exec(t); if (!m) return t; const d = BigInt.asIntN(64, BigInt("0x" + m[3]) * (m[2] ? -1n : 1n) - BigInt(a)); return m[1] + "." + (d < 0n ? "" : "+") + d; };
async function doc(may, chip, code, mo = []) {
  const C = CHIP[chip], o = C.o, n = code.length / o, ra = Array(n).fill(null), f = tam(".o");
  if (may === "cs" || may === "xed") {
    fs.writeFileSync(f, code); const r = await sh(may === "cs" && process.env.CS || A + "/doc-" + may, may === "xed" ? [f] : [chip, f, String(o), ...mo]); if (r.ma) throw Error("doc-cs " + r.ma);
    r.out.split("\n").forEach((l, i) => { const k = l.indexOf("\t"); if (k > 0) ra[i] = { n: +l.slice(0, k), t: dich(chip, sach(l.slice(k + 1)), i * o) }; });
  } else {
    fs.writeFileSync(f, elf(chip, code, o));
    const r = may === "gnu" ? await sh(B + C.god[0], [...C.god.slice(1), ...mo, "-dz", "--no-show-raw-insn", f]) : await sh(B + "llvm-objdump-23", [...C.ld, ...mo, "-dz", "--no-show-raw-insn", f]);
    if (r.ma) throw Error(`${may} đọc: ${r.ma} ${r.err.slice(0, 300)}`);
    let c = null, a0 = 0;
    for (const l of r.out.split("\n")) { const m = /^\s*([0-9a-f]+):\s+(.*)$/.exec(l); if (!m) continue; const a = parseInt(m[1], 16); if (c) { c.n = a - a0; c = null; } if (a % o || a >= code.length) continue; const t = sach(m[2]); if (!t || HONG.test(t)) continue; a0 = a; ra[a / o] = c = { n: code.length - a, t: dich(chip, t, a) }; }
  }
  return ra;
}
async function ghepNasm(L) {
  const ra = Array(L.length).fill(null), s = tam(".asm"), f = tam(".bin"), dong = L.map((t, i) => { if (!t) ra[i] = "trống"; return t || "nop"; });
  for (let v = 0; v < 12; v++) {
    fs.writeFileSync(s, "bits 64\n" + dong.map((t, i) => `times ${i * 16}-($-$$) nop\n` + t).join("\n") + `\ntimes ${L.length * 16}-($-$$) nop\n`); const r = await sh((process.env.NASM || A + "/nasm") + "/nasm", ["-w-all", "-f", "bin", "-o", f, s]); if (!r.ma) break; let moi = 0;
    for (const m of r.err.matchAll(/^[^\n:]*:(\d+): (?:error|fatal|panic|critical): ([^\n]*)/gm)) { const i = (+m[1] - 3) / 2; if (dong[i] !== undefined && dong[i] !== "nop") { dong[i] = "nop"; ra[i] = m[2]; moi++; } }
    if (!moi) throw Error("nasm: " + r.ma + " " + r.err.slice(0, 300));
  }
  const b = fs.readFileSync(f); if (b.length !== 16 * L.length) throw Error("nasm: dài " + b.length); for (let i = 0; i < L.length; i++) if (ra[i] === null) ra[i] = b.subarray(16 * i, 16 * i + 16); return ra;
}
async function docNdisasm(code) {
  const f = tam(".bin"), ra = Array(code.length / 16).fill(null); fs.writeFileSync(f, code); const r = await sh((process.env.NASM || A + "/nasm") + "/ndisasm", ["-b64", f]); let c = null;
  for (const l of r.out.split("\n")) { const m = /^([0-9A-F]{8})  ([0-9A-F]+)\s+(.*)$/.exec(l), t = /^ {9}-([0-9A-F]+)/.exec(l); if (t && c) c.n += t[1].length / 2; if (!m) continue; c = null; const a = parseInt(m[1], 16); if (a % 16 || /^db /.test(m[3])) continue; ra[a / 16] = c = { n: m[2].length / 2, t: m[3].trim() }; }
  return ra;
}
async function ghep(may, chip, L, N) {   // N: độ dài gốc, để RISC-V khỏi tự đổi sang dạng nén
  const C = CHIP[chip], x86 = chip === "x86", ra = Array(L.length).fill(null), nop = "nop", s = tam(".s"), f = tam(".o"), dong = L.map(t => t || nop);
  L.forEach((t, i) => { if (!t) ra[i] = "trống"; });
  for (let v = 0; v < 12; v++) {
    fs.writeFileSync(s, (may === "llvm-intel" ? ".intel_syntax noprefix" : C.dau) + "\n" + dong.map((t, i) => (x86 ? `.org ${i * 16},0x90;` : chip === "riscv64" ? `.p2align 2;.option ${N && N[i] === 2 ? "" : "no"}rvc;` : "") + t).join("\n") + "\n" + (x86 ? `.org ${L.length * 16},0x90\n` : chip === "riscv64" ? ".option rvc;.p2align 2\n" : "")); fs.rmSync(f, { force: true });
    const r = may === "gnu" ? await sh(B + C.gas[0], [...C.gas.slice(1), "-o", f, s]) : await sh(B + "llvm-mc-23", [...C.la, "-filetype=obj", "-o", f, s]);
    if (!r.ma) break; if (typeof r.ma === "string") throw Error(`${may} ghép chết: ${r.ma} ${s}`); let moi = 0;
    for (const m of r.err.matchAll(/^[^\n:]*:(\d+)(?::\d+)?: (?:Error|error|Fatal error): ([^\n]*)/gm)) { const i = +m[1] - 2; if (i >= 0 && i < L.length && dong[i] !== nop) { dong[i] = nop; ra[i] = m[2]; moi++; } }
    if (!moi) { fs.copyFileSync(s, "/tmp/hong.s"); throw Error(`${may} ghép: ${r.ma} ${r.err.split("\n").filter(l => /rror/.test(l)).slice(0, 3).join(" | ")}`); }
  }
  const o = C.o; let b = Buffer.from(textCua(f)); if (b.length % o) b = Buffer.concat([b, Buffer.from("0100", "hex")]); fs.rmSync(s); fs.rmSync(f);
  if (!x86 && b.length !== o * L.length) throw Error(`${may} ghép: dài ${b.length}, chờ ${o * L.length}`);
  for (let i = 0; i < L.length; i++) if (ra[i] === null) { const c = Buffer.alloc(o, x86 ? 0x90 : 0); b.copy(c, 0, i * o, Math.min(b.length, i * o + o)); ra[i] = c; }
  return ra;
}
module.exports = { CHIP, doc, ghep, ghepNasm, docNdisasm, elf, sh, A, B };
