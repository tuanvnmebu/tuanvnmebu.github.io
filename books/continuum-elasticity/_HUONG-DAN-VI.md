# Hướng dẫn: Continuum Mechanics — Foundations and Linear Elasticity

File này chỉ để bạn đọc. Tên file bắt đầu bằng `_` nên Quarto không đưa lên website.

---

## Trong gói này đã có gì

| Phần | Trạng thái |
|---|---|
| Outline đã chốt: 3 phần, 14 chương, mô phỏng cho từng chương | `CONTENT-PLAN.md` |
| `_quarto.yml` (tên, tác giả, footer, thứ tự chương) | xong, chỉ còn `repo-url` sau khi tạo repo |
| `index.qmd` (Overview, bốn thành phần, ký hiệu, nguồn) | xong |
| Sơ đồ cây `sims/overview-map.html` + ảnh `.png` | xong, đã link tới 14 chương |
| 14 file chương `01-…` → `14-…` | file khung: tiêu đề, label, câu hỏi chính, các heading |
| Sách nguồn (LaTeX + PDF, chỉ các chương cần dùng) | `_source/`, **đã git-ignore**, không bị đẩy lên GitHub |
| Chương mẫu để Claude Code bắt chước | `_example-chapter.qmd` (không nằm trong sách) |

Việc còn lại cho Claude Code: viết từng chương + làm mô phỏng + chụp ảnh, rồi đăng lên GitHub Pages.

## Outline tóm tắt

- **A. Mathematical toolkit:** 1 Tensors & index notation · 2 Vector calculus & integral theorems · 3 Linear algebra for mechanics · 4 Variational calculus & weak form
- **B. The continuum framework:** 5 Kinematics · 6 Stress · 7 Balance laws & virtual work · 8 Thermodynamics & constitutive principles
- **C. Linear elasticity:** 9 Hooke's law & isotropic elasticity · 10 Plane problems, thermal stress, BVP · 11 Anisotropy · 12 Energy methods · 13 Classical solutions · 14 Beams & buckling

Chưa đưa vào (có thể làm Part D sau): dimensional analysis, hyperelasticity, viscoelasticity, plasticity, FEM.

---

## Bắt đầu

1. Giải nén vào folder làm việc trong WSL, ví dụ `~/projects/continuum-elasticity`.
2. ```bash
   cd ~/projects/continuum-elasticity
   claude
   ```
3. Dán **prompt khởi động** bên dưới.

Muốn đổi outline (thêm/bớt chương, đổi mô phỏng): sửa `CONTENT-PLAN.md` trước, hoặc bảo Claude Code sửa, rồi mới viết chương.

## Vòng lặp hằng ngày

**Pull → sửa `.qmd` trong VS Code (Preview) → Commit → Push**, như dự án viscoelasticity.
Việc nặng (viết chương, mô phỏng mới, chụp ảnh, build, git) giao Claude Code, nhớ dặn: *"chỉ làm đúng việc này, cho tôi xem diff trước khi commit"*.

---

## Prompt khởi động (dán vào Claude Code)

> Đọc CLAUDE.md, CONTENT-PLAN.md và _HUONG-DAN-VI.md. Khung website đã xong: outline đã duyệt, `_quarto.yml`, `index.qmd`, sơ đồ cây và 14 file chương dạng khung. Sách nguồn nằm trong `_source/` (LaTeX của tôi). Ngôn ngữ nội dung: **tiếng Anh**. Người đọc: **sinh viên kỹ thuật năm cuối / cao học năm nhất**.
>
> Làm theo từng giai đoạn, **xong mỗi giai đoạn thì dừng lại chờ tôi duyệt**:
>
> 0. **Kiểm tra khung:** chạy `quarto render --to html`, báo lỗi nếu có. Khởi tạo git, kiểm tra `_source/` không bị add, tạo repo GitHub public tên **continuum-elasticity**, bật Pages, chạy workflow và đưa tôi link (để mỗi chương viết xong là lên web luôn).
> 1. **Từng chương một, bắt đầu từ chương 1:** viết chương theo đúng `CONTENT-PLAN.md` và mẫu `_example-chapter.qmd`, dịch nội dung từ file `.tex` tương ứng theo bảng quy đổi macro và box trong CLAUDE.md. Làm mô phỏng theo spec trong plan, đúng house style của `sims/example-decay.html` (chữ ≥ 14px, rõ, đậm), kiểm tra số liệu bằng tính tay. Chụp ảnh mô phỏng, build và cho tôi xem. Trình bày tóm tắt cho tôi bằng tiếng Việt.
> 2. Khi tôi duyệt chương nào thì cho tôi xem `git diff`, chờ tôi gõ "ok" rồi mới commit và push.
>
> Không tự ý sửa những gì tôi chưa yêu cầu, không tự ý đổi outline.

### Prompt cho các chương tiếp theo

> Viết chương **[số]** theo CONTENT-PLAN.md, cùng quy trình như chương trước. Xong thì dừng lại cho tôi xem.
