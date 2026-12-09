# Hướng dẫn: website cá nhân chứa nhiều cuốn tài liệu

File này chỉ để bạn đọc, không được đăng lên web.

## Cấu trúc

```
tuanvnmebu.github.io/            ← MỘT repo, MỘT folder trên máy
├── index.qmd                    ← trang chủ = giới thiệu bạn (kèm 2 cuốn mới nhất)
├── research.qmd                 ← trang Research
├── notes.qmd                    ← trang Courses: danh sách mọi cuốn (lấy từ books.yml)
├── books.yml                    ← danh sách cuốn hiện ở trang Courses
├── _books.ejs, site.css         ← mẫu thẻ sách và giao diện 3 trang
├── books/
│   ├── _template/               ← khung trống (không bị build)
│   ├── viscoelasticity/         ← cuốn 1
│   └── <cuốn mới>/              ← thêm sau
├── tools/build_all.sh           ← build trang chủ + mọi cuốn
└── .github/workflows/           ← tự đăng lên web khi push
```

Địa chỉ web:
- Trang chủ (giới thiệu): `https://tuanvnmebu.github.io/` (link cũ `/about.html` tự chuyển về đây)
- Research: `https://tuanvnmebu.github.io/research.html`
- Courses (danh sách sách): `https://tuanvnmebu.github.io/notes.html` (giữ tên file cũ để link cũ không hỏng)
- Mỗi cuốn: `https://tuanvnmebu.github.io/<tên-folder>/`. Tên folder chính là đường dẫn, nên đặt chữ thường, nối bằng dấu `-`, không dấu cách.

## Lần đầu: chuyển sang cấu trúc này

1. Giải nén `tuanvnmebu.github.io.zip`, ví dụ vào `~/tuanvnmebu.github.io`.
2. **Copy** (đừng di chuyển vội) folder `viscoelasticity` hiện tại vào `~/tuanvnmebu.github.io/books/viscoelasticity`.
3. Mở Claude Code trong `~/tuanvnmebu.github.io` và dán **Prompt 1** ở cuối file này.

## Thêm một cuốn mới

Nhắn Claude Code (trong folder `tuanvnmebu.github.io`):

> Tạo cuốn mới tên `heat-transfer` từ `books/_template` theo hướng dẫn trong CLAUDE.md, thêm vào `books.yml`. Chủ đề: … Tài liệu nguồn: … Làm theo từng giai đoạn: (1) đề xuất outline bằng tiếng Việt, chờ tôi duyệt; (2) điền khung và sơ đồ cây; (3) viết từng chương theo mẫu. Cho tôi xem `git diff` và chờ "ok" trước khi commit.

## Sửa hằng ngày

1. Mở VS Code trong folder `tuanvnmebu.github.io`.
2. Mở file `.qmd` của cuốn cần sửa, ví dụ `books/viscoelasticity/03-…qmd` → **Preview** → sửa → lưu.
3. Source Control → **Commit** → **Sync Changes**. Vài phút sau cả website cập nhật.

Muốn xem trước toàn bộ website trên máy: `bash tools/build_all.sh --html`, rồi mở `_site/index.html`.

| Muốn sửa | Mở file |
|---|---|
| Tên website, menu, footer | `_quarto.yml` (ở thư mục gốc) |
| Trang chủ: giới thiệu, sở thích nghiên cứu, học vấn, ảnh | `index.qmd` (gốc); ảnh đặt ở `images/profile.jpg` |
| Trang Research | `research.qmd` |
| Thẻ của từng cuốn ở trang Courses (mô tả, nút PDF, nhãn "In progress") | `books.yml` |
| Màu sắc, giao diện 3 trang; ảnh nền | `site.css` (quy tắc thiết kế ghi trong `DESIGN.md`); font trong `styles.css`; ảnh nền: `images/campus-fall.jpg` (đầu trang) và `images/campus-winter.jpg` (khi cuộn xuống). Thay ảnh: giữ nguyên tên file, nên rộng ít nhất 2560 px |
| Hai cuốn hiện ở trang chủ; nhóm sách ở trang Courses | `books.yml`: `featured: "yes"` và `group:`; ảnh thẻ + số chương: chạy `python3 tools/make_course_cards.py` |
| Nội dung một cuốn | `books/<tên>/…qmd` |
| Thanh điều hướng trong một cuốn (Anh Tuan Le › Courses › tên cuốn) | `navbar` trong `books/<tên>/_quarto.yml` |

---

## Prompt 1: chuyển viscoelasticity vào website cá nhân

> Đọc CLAUDE.md. Tôi vừa copy folder dự án cũ vào `books/viscoelasticity`. Làm từng bước, xong mỗi bước báo tôi:
> 1. Kiểm tra repo cũ (`books/viscoelasticity/.git`) đã push hết chưa (`git -C books/viscoelasticity status`). Nếu còn thay đổi chưa push thì dừng lại và báo tôi.
> 2. Xóa `books/viscoelasticity/.git` và `books/viscoelasticity/.github`.
> 3. Trong `books/viscoelasticity/_quarto.yml`: đổi `title` thành `"Viscoelasticity"`, thêm navbar "← All notes" (href: https://tuanvnmebu.github.io/) giống `books/_template/_quarto.yml`, và đổi `repo-url` (nếu có) thành repo mới với `repo-subdir: books/viscoelasticity`. Sửa các chỗ khác còn ghi "Viscoelasticity from Scratch" (grep).
> 4. Nếu máy có Quarto thì chạy `bash tools/build_all.sh --html` và báo lỗi nếu có.
> 5. Cho tôi xem tổng quan thay đổi, **chờ tôi gõ "ok"**. Sau đó làm phần "First-time publishing" trong CLAUDE.md và đưa tôi link `https://tuanvnmebu.github.io/`.
> 6. Khi trang mới chạy, **hỏi tôi trước** rồi mới tắt GitHub Pages của repo cũ `viscoelasticity` (`gh api -X DELETE repos/tuanvnmebu/viscoelasticity/pages`) và archive repo đó (`gh repo archive tuanvnmebu/viscoelasticity`). Repo cũ cần tắt Pages, vì nó chiếm cùng đường dẫn `/viscoelasticity/`.
