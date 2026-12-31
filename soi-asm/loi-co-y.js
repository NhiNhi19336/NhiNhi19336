// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Gài lỗi nhỏ vào bản chép của Capstone và NASM, dựng lại, xem bộ soi có thấy không. Mỗi lỗi chạy hai hạt; "bắt" là có chỗ lệch mà bản sạch cùng hạt không có.
"use strict";
const cp = require("child_process"), fs = require("fs"), H = process.env.HOME, A = H + "/a", D = A + "/co-y";
const AP = "arch/AArch64/AArch64InstPrinter.c", XD = "arch/X86/X86DisassemblerDecoder.c", XT = "arch/X86/X86ATTInstPrinter.c";
const LOI = [
  ["cs", "arm64", "dịch thanh ghi in thiếu 1 khi dịch đúng 63", AP, '"<imm:"), AArch64_AM_getShiftValue(Val));', '"<imm:"), AArch64_AM_getShiftValue(Val) - (AArch64_AM_getShiftValue(Val) == 63));'],
  ["cs", "arm64", "điều kiện đảo in thành điều kiện thuận", AP, "AArch64CC_getInvertedCondCode(CC)));", "CC));"],
  ["cs", "x86", "chỉ số SIB nhân 8 thành nhân 4", XD, "insn->sibScale = 1 << scaleFromSIB(insn->sib);", "insn->sibScale = 1 << (scaleFromSIB(insn->sib) == 3 ? 2 : scaleFromSIB(insn->sib));"],
  ["cs", "x86", "độ lệch 8 bit mất dấu khi bằng -128", XD, null, null],
  ["nasm", "x86", "vfmadd132ps zmm nhầm sang 213", "x86/insns.dat", /^(VFMADD132PS +zmm.*0f38\.w0) 98/m, "$1 a8"],
  ["nasm", "x86", "vpternlogq zmm thiếu W1", "x86/insns.dat", /^(VPTERNLOGQ +zmm.*0f3a\.)w1/m, "$1w0"],
  ["nasm", "x86", "vpbroadcastd nén độ lệch chia 8", "x86/insns.dat", /^(VPBROADCASTD +zmm\S*mem32 +\[rm:)t1s:/m, "$1t1f64:"],
  ["nasm", "x86", "vpermq zmm imm nhầm sang vpermpd", "x86/insns.dat", /^(VPERMQ +zmm.*imm8.*0f3a\.w1) 00/m, "$1 01"],
  ["nasm", "x86", "vpsravq zmm nhầm sang vpsravd", "x86/insns.dat", /^(VPSRAVQ +zmm.*0f38\.)w1/m, "$1w0"],
];
const chay = (c, a, env = {}, cwd = A) => new Promise(r => cp.execFile(c, a, { cwd, env: { ...process.env, ...env }, maxBuffer: 1 << 28 }, (e, o, x) => r({ e, o: o + x })));
const khoa = (f, nasm) => { const G = JSON.parse(fs.readFileSync(f)), S = new Set(); for (const [k, g] of Object.entries(G)) if (/^(NGHĨA|ĐỌC|DÀI)/.test(k) && !(nasm && /ndisasm/.test(k))) for (const v of g.vd) S.add(k.replace(/ \([a-z,]+\)/, "") + " " + v.ma); return S; };
(async () => {
  fs.mkdirSync(D, { recursive: true }); let bat = 0, dung = 0; const HAT = [101, 102], G0 = { GIO: "14" };
  const soi = (l, h, env) => l[0] === "cs" ? chay("node", [__dirname + "/soi.js", l[1], h, "2", "15000"], { ...G0, ...env }) : chay("node", [__dirname + "/soi-chu.js", "nasm", h, "2"], env);
  const tep = (l, h, d) => `${A}/lech-${l[0] === "cs" ? l[1] : "chu-nasm"}-${h}${d}.json`;
  for (const l of [LOI[0], LOI[2], LOI[4]]) for (const h of HAT) if (!fs.existsSync(tep(l, h, "-sach"))) await soi(l, h, { DUOI: "-sach" });
  const lam = async i => {
    const l = LOI[i], [may, , ten, f, tu, sang] = l, d = `${D}/${i}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d); const env = { DUOI: "-cy" + i };
    if (may === "cs") {
      const g = A + "/capstone/", s = fs.readFileSync(g + f, "utf8"), n = tu ? s.replace(tu, sang) : s.replace(/(static int readDisplacement\([\s\S]*?insn->displacement = )(\w+);/, "$1($2 == -128 ? 128 : $2);"); if (n === s) return console.log("không gài được: " + ten);
      fs.writeFileSync(g + f.replace(".c", `-cy${i}.c`), n); const r = await chay("gcc", ["-O1", "-w", "-DCAPSTONE_HAS_X86", "-DCAPSTONE_HAS_AARCH64", "-DCAPSTONE_USE_SYS_DYN_MEM", "-I", g + "include", "-I", g, g + f.replace(".c", `-cy${i}.c`), __dirname + "/doc-cs.c", g + "b/libcapstone.a", "-o", d + "/doc-cs"]); fs.rmSync(g + f.replace(".c", `-cy${i}.c`)); if (r.e) return console.log("không dựng được: " + ten + r.o.slice(0, 300)); env.CS = d + "/doc-cs";
    } else {
      await chay("cp", ["-r", A + "/nasm", d + "/nasm"]); const p = d + "/nasm/" + f, s = fs.readFileSync(p, "utf8"), n = s.replace(tu, sang); if (n === s) return console.log("không gài được: " + ten); fs.writeFileSync(p, n);
      const r = await chay("make", ["-j2", "nasm"], {}, d + "/nasm"); if (r.e) return console.log("không dựng được: " + ten + r.o.slice(-300)); env.NASM = d + "/nasm";
    }
    dung++; let v = ""; for (const h of HAT) { const r = await soi(l, h, env); if (r.e) { console.log(r.o.slice(0, 300)); continue; } const S = khoa(tep(l, h, "-sach"), may === "nasm"), M = [...khoa(tep(l, h, env.DUOI), may === "nasm")].filter(k => !S.has(k)); if (M.length) { v = `${M.length} chỗ, vd ${M[0]}`; break; } }
    if (v) bat++; console.log(`${v ? "BẮT ĐƯỢC" : "LỌT    "} [${may} ${l[1]}] ${ten}${v ? ": " + v : ""}`); fs.rmSync(d, { recursive: true, force: true });
  };
  const chon = process.argv[2] ? process.argv[2].split(",").map(Number) : LOI.map((_, i) => i); await Promise.all([0, 1, 2].map(async () => { while (chon.length) await lam(chon.shift()); })); console.log(`${bat}/${dung} lỗi cố ý bị bắt`);
})();
