// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Đọc ngược bằng Capstone. doc-cs <arm64|riscv64|x86|x86-intel> <byte thô> <cỡ ô>: mỗi ô một dòng "độ dài<TAB>chữ", không đọc được thì "0".
#include <capstone/capstone.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
int main(int c, char **v) {
  int o = atoi(v[3]), rv = !strcmp(v[1], "riscv64"), arm = !strcmp(v[1], "arm64"); csh h; cs_insn *i; unsigned char b[64];
  if (cs_open(arm ? CS_ARCH_AARCH64 : rv ? CS_ARCH_RISCV : CS_ARCH_X86, arm ? 0 : rv ? CS_MODE_RISCV64 | CS_MODE_RISCV_C | CS_MODE_RISCV_FD | CS_MODE_RISCV_V | CS_MODE_RISCV_A | CS_MODE_RISCV_ZBA | CS_MODE_RISCV_ZBB | CS_MODE_RISCV_ZBC | CS_MODE_RISCV_ZBKB | CS_MODE_RISCV_ZBKC | CS_MODE_RISCV_ZBKX | CS_MODE_RISCV_ZBS : CS_MODE_64, &h)) return 2;
  if (!strcmp(v[1], "x86")) cs_option(h, CS_OPT_SYNTAX, CS_OPT_SYNTAX_ATT);
  FILE *f = fopen(v[2], "rb");
  for (unsigned long a = 0; fread(b, 1, o, f) == (size_t)o; a += o)
    if (cs_disasm(h, b, o, a, 1, &i)) printf("%d\t%s %s\n", i->size, i->mnemonic, i->op_str), cs_free(i, 1); else puts("0");
}
