// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// Đọc ngược bằng XED của Intel, làm trọng tài cho x86. doc-xed <byte thô>: ô 16 byte, mỗi ô một dòng "độ dài<TAB>chữ", không đọc được thì "0".
#include "xed/xed-interface.h"
#include <stdio.h>
#include <string.h>
int main(int c, char **v) {
  unsigned char b[16]; char t[256]; xed_tables_init(); FILE *f = fopen(v[1], "rb");
  for (unsigned long a = 0; fread(b, 1, 16, f) == 16; a += 16) {
    xed_decoded_inst_t d; xed_decoded_inst_zero(&d); xed_decoded_inst_set_mode(&d, XED_MACHINE_MODE_LONG_64, XED_ADDRESS_WIDTH_64b);
    xed3_operand_set_lzcnt(&d, 1); xed3_operand_set_tzcnt(&d, 1);
    if (xed_decode(&d, b, 15) != XED_ERROR_NONE || !xed_format_context(XED_SYNTAX_ATT, &d, t, sizeof t, a, 0, 0)) puts("0");
    else printf("%u\t%s\n", xed_decoded_inst_get_length(&d), t);
  }
}
