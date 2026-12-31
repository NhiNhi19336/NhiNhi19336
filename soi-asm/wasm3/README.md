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

## Chưa kiểm

- SpiderMonkey, WasmEdge, WAMR, GraalWasm, wasmi. Endive 1.3.1 chưa đọc được phần lớn bài.
- v128 trong struct và array, `call_ref` nhận hàm ngoài, chuỗi, luồng, stack switching.
- Khối nhiều giá trị, NaN (đổi về 0 trước khi trộn), chip ARM64.
- Lỗi rò bộ nhớ và lỗi an toàn: bộ này chỉ so kết quả.
