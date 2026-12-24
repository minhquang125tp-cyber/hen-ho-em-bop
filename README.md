# Hẹn hò tối nay 💕

App tĩnh nhỏ xinh để mời người yêu đi hẹn hò, có quiz vui chọn quán ăn. Không cần build. Phần lưu câu trả lời chạy bằng Vercel Functions + Vercel Blob.

## Cách sửa nội dung

- **Quán ăn, chỗ đi tiếp**: sửa `RESTAURANTS` và `ROUND2_PLACES` ở đầu [`script.js`](script.js), hình để trong `images/quan`.
- **Câu hỏi**: sửa mảng `QUIZ` trong [`script.js`](script.js).
- **Lời nhắn, tên người yêu**: sửa trực tiếp trong [`index.html`](index.html).
- **Lời thoại trong phim**: sửa `INTRO_LINES` và `FILM_LINES` ở đầu [`film.js`](film.js).
- **Màu sắc, giao diện**: sửa [`style.css`](style.css).

## Xem câu trả lời

Mở `/results.html`. Trang này công khai, ai có link cũng xem được. Muốn xoá lịch sử thì xoá file trong kho Blob trên Vercel. Trang tự cập nhật mỗi phút (bấm Tải lại để xem ngay), lượt mới nhất nằm trên cùng. Mỗi lựa chọn được lưu ngay khi bấm nên thoát giữa chừng vẫn còn.

Biến môi trường cần có trên Vercel (Project → Settings → Environment Variables):

- `BLOB_READ_WRITE_TOKEN`: có sẵn khi nối kho Vercel Blob `hen-ho-em-bop-answers` (riêng tư) vào project.

## Xem thử ở máy

Mở trực tiếp file `index.html` bằng trình duyệt, hoặc chạy 1 static server bất kỳ, ví dụ:

```bash
python -m http.server 8080
```

rồi mở `http://localhost:8080`.

Không có Python/Node? Trên Windows có thể chạy sẵn `serve.ps1` đi kèm:

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```

rồi mở `http://localhost:8123`.

## Deploy lại sau khi sửa

Nếu đã kết nối repo này với Vercel, chỉ cần `git push` lên `main` là Vercel tự deploy lại bản mới.
