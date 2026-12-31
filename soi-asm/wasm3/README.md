# wasm3: soi máy chạy WebAssembly 3.0 bằng @_x

<div align="justify">

Mỗi bài sinh ra hai bản cùng nghĩa. Bản A là tệp WebAssembly 3.0 viết thẳng byte. Bản B viết bằng @_x 2.0: tham chiếu thành địa chỉ trong bộ nhớ, ngoại lệ thành biến toàn cục, mọi phép kiểm viết ra bằng lệnh thường. Bản B là mốc: máy nào chạy bản A ra khác bản B thì tra đặc tả. Lõi @_x không đổi, không cần mã mới.

**Có trong bài:** struct, array, i31, kiểu con và nhóm đệ quy, `ref.test`, `ref.cast`, `br_on_*`, hàm có kiểu, gọi đuôi, `try_table` / `throw` / `throw_ref`, memory64, table64, nhiều bộ nhớ, số học 128 bit, hằng mở rộng.

</div>

```
node so.js <hạt> <số bài> <máy,máy|het>      so với mốc
node rut.js <hạt> <máy>                      rút nhỏ bài lệch
node loi-co-y.js [số bài] [hạt] [mẫu tên]    gài lỗi để đo
```

`ATX` = bản clone neutral-assembly, `MAY3` = nơi để máy (mặc định `~/w`). Thêm máy: viết `may-them.js` cạnh `may.js`.

## Số đo (31/12/2026)

- **Lỗi cố ý:** 17/17 bị bắt, 0 báo oan trên 500 bài. Hai lỗi hiếm nhất (`array.get_s`, `i31.get_u`) chỉ lộ ở 1 và 2 bài trong 500, nên chạy ít bài có thể lọt.
- **Lỗi gài vào mã nguồn wasmtime:** 4/5 bị bắt (một cái lộ ra bằng treo máy). Cái còn lại chỉ làm rò bộ nhớ, so kết quả không thấy được.
- **Đợt cuối:** 2 700 bài, không máy nào ra sai số: V8 16.2.70 và 16.2.97 (cả bản kiểm lỗi), JavaScriptCore trong Bun 1.5.0, wasmtime 52.0.1 (Cranelift, Pulley, ba bộ dọn rác). Đổi máy chạy mốc sang JavaScriptCore và wasmtime: vẫn khớp.
- **Binaryen 134 và bản 30/12:** một lỗi ra số sai ở pass `gsi`, đã báo (WebAssembly/binaryen 9565). Bỏ pass đó (`BOQUA=gsi`) thì không lệch.

## Chưa kiểm

- SpiderMonkey, WasmEdge, WAMR, GraalWasm, wasmi. Endive 1.3.1 chưa đọc được phần lớn bài.
- v128 trong struct và array, `call_ref` nhận hàm ngoài, chuỗi, luồng, stack switching.
- Khối nhiều giá trị, NaN (đổi về 0 trước khi trộn), chip ARM64.
- Lỗi rò bộ nhớ và lỗi an toàn: bộ này chỉ so kết quả.
