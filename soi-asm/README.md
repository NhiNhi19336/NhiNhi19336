# soi-asm: soi chéo trình ghép và trình đọc ngược mã máy

<div align="justify">

Nhiều máy cùng làm một việc rồi so: máy này đọc mã ra chữ, máy kia ghép chữ lại thành mã; hoặc cùng một dòng chữ đưa cho hai trình ghép. Lệch thì đối chiếu tài liệu chip trước rồi mới gọi là lỗi.

**Máy đã soi:** GNU binutils 2.46.1, LLVM 23.1.7, Capstone `next` 711734d, NASM fbdc8856 (3.02), Intel XED v2026.11.29 làm trọng tài cho x86. Chip: x86-64 (gồm AVX10.2, APX), ARM64, RISC-V 64.

</div>

| Tệp | Việc |
|---|---|
| `soi-atx.js <x86\|arm64>` | @_x làm mốc: mã từ bảng số của `chip/`, mọi máy phải đọc và ghép lại đúng |
| `soi-chu.js <x86\|nasm\|arm64\|riscv64> <hạt> [k]` | cùng một dòng, hai trình ghép, số ở mép (nhanh nhất, ra nhiều lỗi nhất) |
| `soi.js <chip> <hạt> <vòng> [cỡ] [--quet]` | sinh mã ngẫu nhiên, đọc, ghép lại, so |
| `soi-nasm.js <hạt> <vòng> [--quet]` | NASM và ndisasm, XED phân xử |
| `quet-he-thong.js <i/3>` | đi hết 233 472 lệnh hệ thống ARM64 |
| `gon.js <tệp kết quả>` | gom kết quả, bỏ chỗ khác tên mà cùng nghĩa |
| `mot.js <chip> <hex>` | một lệnh, mọi máy đọc |
| `loi-co-y.js` | gài lỗi cố ý để đo |

Phần WebAssembly 3.0 nằm ở `wasm3/`.

Công cụ nằm ở `~/a` (đổi bằng biến `ASM`); không gói lạ, chỉ Node.

## Số đo (30/12/2026)

- **Lỗi cố ý:** bắt 9/9 (4 trong Capstone, 5 trong NASM).
- **Mốc @_x:** 342 dạng x86-64 và 135 dạng ARM64, 56 617 lệnh, 347 678 lượt ghép lại, 0 lệch, 0 báo oan. Dạng nhảy tới nhãn không nằm trong bài này.
- **Cùng dòng chữ:** ARM64 40 596 dòng, lệch 9 (đều là lỗi thật hoặc mã chưa cấp). RISC-V 2 725 dòng, lệch 0. x86-64 68 928 dòng, lệch 47 (một lỗi thật của LLVM, còn lại là nhiễu tiền tố ở lệnh nhảy).
- **ndisasm:** 28 448 lượt; 1 010 lệnh không đọc được, 1 293 đọc sai. Vá thử 5 chỗ thì còn 81 và 218.

## Chưa kiểm

- Bản đang phát triển của binutils (máy chủ chặn), chip thật, ARM 32 bit, x86 chế độ 16/32 bit.
- `gon.js` bỏ bằng luật viết tay, nên có thể bỏ nhầm; tệp kết quả gốc vẫn giữ đủ.
