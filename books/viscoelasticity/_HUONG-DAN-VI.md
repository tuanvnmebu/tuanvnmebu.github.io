# Hướng dẫn làm việc từ A tới Z

File này chỉ để bạn đọc. Tên file bắt đầu bằng dấu `_` nên Quarto sẽ không đưa nó lên website.

---

## Phần 1. Cài đặt (chỉ làm một lần)

1. **GitHub Desktop** (desktop.github.com): cài rồi đăng nhập tài khoản GitHub.
2. **VS Code** (code.visualstudio.com).
3. **Quarto** (quarto.org → Get Started).
4. Trong VS Code, mở tab **Extensions** → tìm **Quarto** → Install.
5. *(Tùy chọn, nếu muốn xuất PDF trên máy)* Trong VS Code chọn Terminal → New Terminal, rồi gõ:
   ```
   quarto install tinytex
   ```

## Phần 2. Đưa dự án lên GitHub (chỉ làm một lần)

1. Giải nén `viscoelasticity.zip`, ví dụ vào `Documents/viscoelasticity`.
2. Mở GitHub Desktop → **File → Add local repository…** → chọn folder đó → bấm "create a repository" → **Create repository**.
3. Ô **Summary**: gõ `First version` → **Commit to main**.
4. Bấm **Publish repository**. **Bỏ tick "Keep this code private"**, vì GitHub Pages miễn phí cần repo public. Bấm Publish.
5. Chọn **Repository → View on GitHub** → vào **Settings → Pages** → mục **Source** chọn **GitHub Actions**.
6. Vào tab **Actions** → chọn **Publish** → **Run workflow**. Chờ 5–8 phút đến khi có dấu ✓ xanh.
7. Website của bạn: `https://TEN-GITHUB.github.io/viscoelasticity/`

## Phần 3. Vòng lặp sửa hằng ngày

1. Mở VS Code → **File → Open Folder** → chọn folder `viscoelasticity`.
2. Mở một file `.qmd` → bấm **Preview** (góc trên phải) hoặc `Ctrl/Cmd + Shift + K`. Bản xem trước hiện bên cạnh và tự cập nhật mỗi lần bạn lưu (`Ctrl/Cmd + S`).
3. Sửa xong thì mở GitHub Desktop → gõ tóm tắt → **Commit to main** → **Push origin**.
4. Đợi vài phút, website và PDF tự cập nhật.

**Sửa nhanh khi không có máy:** vào trang repo trên GitHub, bấm phím `.` để mở VS Code ngay trên trình duyệt. Sửa xong thì Commit & Push.
Lần sau quay lại máy, trong GitHub Desktop bấm **Fetch origin → Pull** trước khi sửa tiếp.

## Phần 4. Muốn sửa cái gì thì mở file nào

| Muốn sửa | Mở file |
|---|---|
| Tên tài liệu, tên tác giả, thứ tự chương | `_quarto.yml` |
| Trang Overview (chương 0) | `index.qmd` |
| Nội dung từng chương | `00-…qmd` đến `10-…qmd` |
| Ô và chữ trong sơ đồ cây | `sims/overview-map.html`, danh sách `COLS` ở đầu file |
| Font, cỡ chữ, giãn dòng trên **website** | `styles.css`: `--text-font`, `--text-size`, `--line-height` |
| Font, cỡ chữ, giãn dòng trong **PDF** | `_quarto.yml`, khối `pdf:`: `fontsize`, `linestretch`, `mainfont` |
| Thông số của một mô phỏng | file tương ứng trong `sims/` |

## Phần 5. Cú pháp hay dùng (viết trong file `.qmd`)

```markdown
## Tiêu đề mục
**đậm**, *nghiêng*

Công thức trong dòng: $\sigma = E\varepsilon$

Công thức riêng một dòng, có đánh số:
$$
E_{rel}(t) = k_e + k_1 e^{-t/\tau}
$$ {#eq-ten-nhan}

Trích dẫn: @eq-ten-nhan, @fig-ten-hinh, @sec-ten-chuong

Hình: ![Chú thích.](figures/ten-anh.png){#fig-ten-hinh width="80%"}

Video: {{< video https://www.youtube.com/watch?v=... >}}

Mô phỏng: {{< sim file="ten-file" height="500" caption="Chú thích." >}}
```

Chi tiết đầy đủ có trong phụ lục **Authoring guide** trên website.

## Phần 6. Thêm chương hoặc mô phỏng mới

- **Chương mới:** tạo file `.qmd`, thêm tên file vào đúng phần (part) trong `_quarto.yml`, rồi thêm một ô cho nó trong `sims/overview-map.html`.
- **Mô phỏng mới:** đặt `ten.html` vào `sims/`, chụp màn hình lưu thành `ten.png` cùng chỗ (bản PDF dùng ảnh này), rồi chèn bằng `{{< sim file="ten" ... >}}`.
- Sau khi sửa sơ đồ cây hoặc một mô phỏng, nhớ chụp lại ảnh `.png` của nó cho bản PDF.

## Phần 7. Khi có lỗi

- **Tab Actions có dấu ✗ đỏ:** bấm vào → bấm bước bị đỏ → copy đoạn lỗi → gửi Claude.
- **Website báo 404:** kiểm tra lại Settings → Pages → Source đã chọn **GitHub Actions** chưa.
- **Ký hiệu bị mất trong PDF:** đặt ký hiệu toán vào trong `$...$`.
