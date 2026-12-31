# soi-asm: soi chéo trình ghép và trình đọc ngược mã máy

<div align="justify">

Nhiều máy cùng làm một việc rồi so: máy này đọc mã ra chữ, máy kia ghép chữ lại thành mã; hoặc cùng một dòng chữ đưa cho hai trình ghép. Lệch thì đối chiếu tài liệu chip trước rồi mới gọi là lỗi.

**Máy đã soi:** GNU binutils 2.46.1, LLVM 23.1.7, Capstone `next` 711734d, NASM fbdc8856 (3.02), Intel XED v2026.11.29 làm trọng tài cho x86. Chip: x86-64 (gồm AVX10.2, APX), ARM64, RISC-V 64.

</div>

| Tệp | Việc |
|---|---|
| `soi-atx.js <x86\|arm64>` | @_x làm mốc: mã từ bảng số của `chip/`, mọi máy phải đọc và ghép lại đúng |
| `soi-chu.js <x86\|nasm\|arm64\|riscv64> <hạt> [k]` | cùng một dòng, hai trình ghép, số ở mép |
| `soi.js <chip> <hạt> <vòng> [cỡ] [--quet]` | sinh mã ngẫu nhiên, đọc, ghép lại, so |
| `soi-nasm.js <hạt> <vòng> [--quet]` | NASM và ndisasm, XED phân xử |
| `quet-he-thong.js <i/3>` | đi hết 233 472 lệnh hệ thống ARM64 |
| `gon.js <tệp kết quả>` | gom kết quả, bỏ chỗ khác tên mà cùng nghĩa |
| `mot.js <chip> <hex>` | một lệnh, mọi máy đọc |
| `loi-co-y.js` | gài lỗi cố ý để đo |

Phần WebAssembly 3.0 nằm ở `wasm3/`.

Công cụ nằm ở `~/a` (đổi bằng biến `ASM`); không gói lạ, chỉ Node.

## Chưa kiểm

- Bản đang phát triển của binutils, chip thật, ARM 32 bit, x86 chế độ 16/32 bit.
- `gon.js` bỏ bằng luật viết tay, nên có thể bỏ nhầm; tệp kết quả gốc vẫn giữ đủ.
