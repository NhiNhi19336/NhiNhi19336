// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
const { doc, ghep } = require("./cong-cu.js");
(async () => { for (const [c, h] of [["arm64", "2000028b04000014c0030058e00f1ff8ffffffff"], ["riscv64", "13050500630001fe0100010057050302"], ["x86", "4801d890909090909090909090909090eb109090909090909090909090909090" + "c5f858c1909090909090909090909090"]]) for (const m of ["gnu", "llvm", "cs"]) {
  const r = await doc(m, c, Buffer.from(h, "hex")); console.log(c, m, r.map(x => x && x.n + "|" + x.t).join(" ; ")); if (m !== "cs") console.log("   ", (await ghep(m, c, r.map(x => x && x.t))).map(x => x.toString("hex")).join(" ")); } })();
