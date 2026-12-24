# Hẹn hò tối nay 💕

App tĩnh nhỏ xinh để mời người yêu đi hẹn hò, có quiz vui chọn quán ăn. Không cần build. Phần lưu câu trả lời chạy bằng Vercel Functions + Redis.

## Cách sửa nội dung

- **Tên quán ăn thật**: mở [`script.js`](script.js), sửa mảng `RESTAURANTS` ở đầu file (đang để tên mẫu).
- **Câu hỏi quiz**: sửa mảng `QUIZ` trong [`script.js`](script.js).
- **Lời nhắn, tên người yêu**: sửa trực tiếp trong [`index.html`](index.html).
- **Màu sắc, giao diện**: sửa [`style.css`](style.css).

## Xem câu trả lời

Mở `/results.html`, nhập mã bí mật. Trang tự cập nhật mỗi 10 giây, lượt mới nhất nằm trên cùng. Mỗi lựa chọn được lưu ngay khi bấm nên thoát giữa chừng vẫn còn.

Biến môi trường cần có trên Vercel (Project → Settings → Environment Variables):

- `REDIS_URL` (hoặc tên cũ `hen_ho_em_bop_REDIS_URL`): địa chỉ Redis. Gói miễn phí bị xoá khi lâu không dùng, nên `vercel.json` có cron gọi `/api/keepalive` mỗi ngày.
- `RESULTS_SECRET`: mã bí mật để xem kết quả. Chưa đặt thì trang kết quả bị khoá.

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
