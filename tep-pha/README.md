# Tệp phá / Hostile files

<div align="justify">

Tệp `.wasm` phá, hỏng và giả vờ đáng ngờ, để thử bộ soi tệp của [neutral-assembly](https://github.com/NhiNhi19336/neutral-assembly).

Hostile, broken and pretend-suspicious `.wasm` files for trying out the neutral-assembly file inspector.

</div>

```
git clone https://github.com/NhiNhi19336/neutral-assembly
git clone -b do-choi --single-branch https://github.com/NhiNhi19336/NhiNhi19336 do-choi
cd do-choi/tep-pha
node tao.js            # 50 tệp hỏng, hạt 1 / 50 broken files, seed 1
node tao.js 500 7      # 500 tệp hỏng, hạt 7 / 500 broken files, seed 7
```

<div align="justify">

Cần Node, không cần cài thêm gì. Tệp ra nằm trong `ra/`; mỗi lần chạy, các tệp `.wasm` cũ trong đó bị xóa. Cùng hạt thì ra cùng tệp.

Needs Node and nothing else. Files land in `ra/`; each run deletes the old `.wasm` files there. Same seed, same files.

- `pha-*`: khai 4 tỉ mục, lồng 1 triệu khối, số không dứt. / Claims 4 billion entries, nests a million blocks, never-ending numbers.
- `hong-*`: tệp lành bị cắt cụt hoặc đổi byte; vài tệp vẫn còn đọc được. / A sound file cut short or with bytes changed; a few still parse.
- `gia-*`: ghép từ `may-dao-gia.lenh` và `gia-vo.lenh`, chỉ có hình dạng đáng ngờ. / Built from the two `.lenh` files; only the shape is suspicious.

**Vô hại ra sao:** `tao.js` chỉ ghi vào `ra/`, không ra mạng, không chạy tệp `.wasm` nào. Hai mẫu giả không đào gì, không gửi gì. Nhưng tệp `pha-*` có thể làm công cụ khác chậm, treo hay tốn bộ nhớ, và trình diệt virus có thể báo nhầm tệp `gia-*`: chỉ thử trên máy mình, đừng gửi lên máy chủ của người khác.

**How harmless:** `tao.js` only writes to `ra/`, uses no network and runs no `.wasm` file. The two samples mine and send nothing. Still, `pha-*` files can slow, hang or exhaust other tools, and antivirus may wrongly flag `gia-*`: use them on your own machine, not on other people's servers.

</div>
