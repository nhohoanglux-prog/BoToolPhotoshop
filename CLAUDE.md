# BoToolPhotoshop – ghi chú cho Claude

⛔🔴 **LUẬT ĐỎ (Phúc, 13.12.2026):** mặc định Phúc đã chạy file mới nhất AI giao (trừ khi Phúc nói chưa); cái Phúc không nhắc = đã OK, không đụng, không dựng lại; bản sau chỉ làm đúng cái được nhắc (.rb là file vá). Bản đầy đủ: kho KienThucKienTruc `He-thong/quy-tac/luat-do-chi-sua-cai-duoc-nhac.md`.

Đọc file này thay vì đọc lại lịch sử chat dài.

## Người dùng (phúc)
- Luôn trả lời bằng tiếng Việt có dấu đầy đủ.
- Hỏi vài câu ngắn để hiểu đúng trước khi làm.
- Không rành code: mỗi lần giao chỉ gửi MỘT file zip + hướng dẫn ngắn, từng bước.
- Dùng Photoshop 2021/2022 trên Windows 11.

## Kho này là gì
Nguồn cập nhật cho panel "Tool Launcher" trong Photoshop. Nút "⬇ Cập nhật" trong panel đọc
`https://raw.githubusercontent.com/nhohoanglux-prog/BoToolPhotoshop/main/capnhat.json`.
Cấu trúc kho = cấu trúc file zip giao cho người dùng:

```
capnhat.json                      danh sách phiên bản (panel + từng tool)
HuongDan.txt                      hướng dẫn cài 5 bước (UTF-8 có BOM, CRLF)
1_CaiPanel/CaiDat.bat, GoCaiDat.bat
1_CaiPanel/com.phuc.toollauncher/ panel CEP (index.html, js/main.js, jsx/host.jsx, css/, CSXS/manifest.xml)
2_ThuMucTool/*.jsx                các tool; file bắt đầu bằng "_" bị panel bỏ qua (_MauTool.jsx là mẫu)
```

## Panel Tool Launcher (CEP, không dùng UXP vì UXP không chạy được .jsx)
- Quét thư mục tool người dùng chọn (tối đa 3 cấp), tìm kiếm không dấu, chia nhóm, bấm 1 lần là chạy bằng `$.evalFile`.
- Hiện phiên bản/ngày của từng tool; cuối bảng hiện phiên bản panel.
- Cập nhật: so `capnhat.json` với phiên bản tại máy, tải hết rồi mới ghi đè (qua `TL_writeFile` trong host.jsx, .jsx ghi kèm BOM). Tool khớp theo tên file. Panel cập nhật thì tự tải lại.
- Khi Photoshop đang Transform/mở hộp thoại, evalScript xếp hàng chờ: sau 3 giây panel báo "Photoshop đang bận" và tự chạy tiếp; chỉ so phiên bản tool sau khi quét xong thư mục (tránh ghi nhầm "tool mới").
- Tự ẩn khi chạy tool (v1.5.0, mặc định bật, ô "Tự ẩn bảng khi chạy tool", localStorage tl.autoHide): manifest có thêm extension ẩn `com.phuc.toollauncher.bg` (bg.html/js/bg.js, Type Custom, StartOn applicationActivate; panel cũng requestOpenExtension nó). Bắt tay run → ack → go: bảng gửi run, bg trả ack, bảng gửi go rồi closeExtension; bg chạy `$.evalFile` trong engine của nó, xong thì requestOpenExtension lại bảng (lỗi thì alert). Không có ack trong 1,2 giây (chưa khởi động lại Photoshop sau khi thêm extension) thì chạy ngay trong bảng như cũ, không bao giờ chạy 2 lần. CHƯA kiểm chứng trên Photoshop thật.
- Icon + Thanh Tool (v1.6.0): icon Lucide (ISC, icons-LICENSE.txt) nhúng trong js/icons.js; tool chọn icon bằng dòng `@icon: <tên>` ở đầu file, chưa có thì dùng TL_ICON_BY_FILE trong icons.js, không có nữa thì vẽ chữ cái đầu. Tên icon có sẵn: align-center, axis-3d, blend, book-open, box, boxes, brush, building-2, camera, circle, clipboard-list, contrast, copy, crop, cuboid, download, droplet, eraser, eye, feather, file-down, file-image, file-output, file-text, flip-horizontal-2, folder, folder-open, frame, gauge, grid-3x3, hash, house, image, images, layers, layers-2, layout-grid, layout-template, link, list-ordered, lock, map, maximize, minimize, moon, move, paintbrush, palette, panels-top-left, pen-tool, pin, pin-off, pipette, printer, puzzle, rectangle-horizontal, refresh-cw, rotate-cw, ruler, save, scaling, scan-line, scissors, search, settings, shapes, sliders-horizontal, sparkles, spline, square, stamp, star, sticker, sun, table, text, trash-2, tree-pine, triangle, type, upload, wand, wand-sparkles, wrench, zap. Muốn icon khác: lấy từ gói npm lucide-static rồi thêm vào icons.js (tăng phiên bản panel).
  Thanh Tool = extension `com.phuc.toollauncher.bar` (bar.html/js/bar.js/css/bar.css, Panel, Menu "Thanh Tool", dùng chung host.jsx): chỉ hiện tool đã ghim, chỉ icon, tooltip = title, rộng > cao thì xếp ngang. Ghim: chuột phải tool trong Tool Launcher → menu Ghim/Bỏ ghim/Mở Thanh Tool/Chạy tool. Danh sách ghim + thư mục lưu ở `Folder.userData/BoToolPhotoshop/ThanhTool.json` ({folder, pins:[tên file viết thường]}), đổi xong bắn sự kiện CSXS `com.phuc.toollauncher.pins` để Thanh Tool tải lại. Thanh Tool chạy tool ngay trong engine của nó (không tự ẩn). CHƯA kiểm chứng trên Photoshop thật.
- Người dùng đã chạy panel trên Photoshop thật (v1.2.0 hoạt động).

- Chủ đề giao diện (v1.7.0, 2026-12-13, Phúc chê panel xấu, muốn chọn theo chủ đề): css/themes.css + setTheme() trong main.js, localStorage tl.theme2, mặc định "apple" (trắng tinh tế kiểu Apple, Phúc yêu cầu 2026-12-13: đẹp, sạch, trắng, tinh tế). Không dùng flex gap (Chromium cũ). Thiết kế mới đọc KienThucKienTruc He-thong/skills/thiet-ke-giao-dien. CHƯA chạy trên Photoshop thật.

## Quy ước đầu file mỗi tool (bắt buộc, lưu UTF-8 có BOM)
```
#target photoshop
/*
  @name: Tên hiện trong panel
  @group: Nhóm (Artboard, Xuất file, ...)
  @desc: Một dòng mô tả ngắn.
  @version: 1.0.0
  @date: 2026-11-25
  @icon: box            (không bắt buộc, tên icon Lucide, xem danh sách ở mục Panel bên trên)
*/
```

## Khi sửa hoặc thêm tool / panel
Kho này là bản gốc duy nhất (bản trong /mnt/project-files chỉ là bản sao, có thể cũ).
1. Sửa code. Tăng `@version` và `@date` của tool đó (sửa nhỏ: 1.0.1, thêm tính năng: 1.1.0).
   Sửa panel thì tăng `PANEL_VERSION`, `PANEL_DATE` trong `js/main.js` và Version trong `CSXS/manifest.xml`.
2. Thêm một dòng vào đầu mục ngày trong `CHANGELOG.md`, đúng dạng (panel đọc dòng này làm ghi chú "Có gì mới"):
   `- TenFile.jsx v1.1.0: thay đổi gì` hoặc `- Panel Tool Launcher v1.2.0: thay đổi gì`
3. Chạy `python3 dong_goi.py` (tạo lại `capnhat.json` và `/mnt/project-files/BoToolPhotoshop.zip`), commit, push lên `main`.
4. Báo người dùng: mở panel là thấy khung "🔔 Có bản mới" kèm ghi chú, bấm "⬇ Cập nhật ngay". Tool vừa cập nhật có nhãn MỚI.
   Chỉ gửi zip mới khi cài lần đầu hoặc khi sửa `CaiDat.bat`/`manifest.xml`.
   Từ panel v1.4.0, panel lấy mã commit mới nhất qua api.github.com rồi tải raw theo mã đó nên bản mới hiện ngay (API lỗi/hết 60 lượt/giờ thì quay về main/, có thể trễ ~5 phút).

## LỖI EXTENDSCRIPT PHẢI NHỚ: toán tử ?: lồng nhau
ExtendScript (Photoshop) tính `a ? x : b ? y : z` SAI (kết hợp từ trái: `(a ? x : b) ? y : z`), nên khi a đúng lại ra y.
LUÔN viết có ngoặc: `a ? x : (b ? y : z)`. Đây là nguyên nhân số trang trái nằm giữa suốt SoTrangTuDong v1.0.1–1.5.2
(h == 0 bị hiểu thành canh giữa; dọc v == 2 là nhánh cuối nên vẫn đúng). Mock node KHÔNG bắt được lỗi này.
Kiểm tra nhanh: `grep -n " ? .* : .* ? " 2_ThuMucTool/*.jsx` rồi xem dòng nào thiếu ngoặc.

## Nút Dừng cho tool chạy hàng loạt (người dùng yêu cầu, bắt buộc cho tool mới chạy lâu)
Mỗi tool chạy hàng loạt chép NGUYÊN khối "Thanh tiến trình + nút Dừng (Esc) – khối dùng chung" (progOpen/prog/progClose/isStopErr, giống hệt nhau ở SoTrangTuDong, DanhSoArtboard, XuatArtboardNen, CheDoNhe; không dùng #include vì panel chỉ tải file .jsx không bắt đầu bằng "_").
prog() ném lỗi PROG_STOP khi bấm Dừng/Esc; isStopErr() nhận cả lỗi Esc của Photoshop (mã 8007). Tool bắt lỗi rồi trả file về y như cũ: lưu doc.activeHistoryState trước khi chạy (hoặc snapshot như CheDoNhe) và quay về; tool xuất file thì xoá file đã lỡ chép ra. app.refresh() trong prog() chỉ gọi mỗi ~0,6 giây. CHƯA kiểm chứng nút Dừng trên Photoshop thật (palette có nhận click khi đang chạy hay không); Esc của Photoshop là dự phòng.

## Các tool hiện có
Trước khi sửa tool nào, đọc đúng file ghi chú của nó ở cột cuối; có gì mới thì ghi vào file đó, không ghi vào CLAUDE.md. CHANGELOG.md chỉ giữ dòng mới, cũ ở `lich-su/CHANGELOG-cu.md` (chỉ grep).

| File | Nhóm | Ghi chú (đọc khi sửa) |
|---|---|---|
| BrushMauNuoc.jsx | Diễn họa | lich-su/BrushMauNuoc.md |
| RaiCay.jsx | Diễn họa | lich-su/RaiCay.md |
| ThuocDo.jsx | Đo đạc | lich-su/ThuocDo.md |
| DanhSoArtboard.jsx | Artboard | lich-su/DanhSoArtboard.md |
| XuatArtboardNen.jsx | Xuất file | lich-su/XuatArtboardNen.md |
| XoayIsometric.jsx | Hình chiếu trục đo | lich-su/XoayIsometric.md |
| CheDoNhe.jsx | Tối ưu file | lich-su/CheDoNhe.md |
| KeDuongGiong.jsx | Artboard | lich-su/KeDuongGiong.md |
| HatAnh.jsx | Hiệu ứng ảnh | lich-su/HatAnh.md |
| SoTrangTuDong.jsx | Artboard | lich-su/SoTrangTuDong.md |

## Đưa lên GitHub (Phúc, 14.12.2026)
File .md, tool, brush, plugin luôn đưa lên GitHub. Brush/tài nguyên của người khác chỉ để ở kho riêng tư.

## MỖI PHẦN MỀM MỘT KHO (người dùng yêu cầu 2026-11-26)
Người dùng hay chia sẻ bộ tool cho người khác, nên mỗi phần mềm có kho GitHub riêng, mỗi kho có CLAUDE.md + CHANGELOG.md riêng:
- Photoshop: kho này, nhohoanglux-prog/BoToolPhotoshop. KHÔNG đổi tên kho (panel cập nhật theo tên).
- SketchUp: nhohoanglux-prog/BoToolSketchUp (plugin "Mặt bằng xiên" v1.2.0 trở đi, chuyển từ thư mục 3_SketchUp cũ của kho này).
  Sửa plugin SketchUp thì làm ở kho đó, đọc CLAUDE.md của kho đó.
- Phần mềm mới (InDesign, AutoCAD…) thì tạo kho mới BoTool<TênPhầnMềm>.
Không để code phần mềm khác vào kho này. Tool Photoshop HatAnh.jsx (hạt ảnh cho ảnh xuất từ SketchUp) vẫn ở đây vì nó là .jsx.

## 🔴 CHỌN MODEL (Phúc, 26.12.2026)
Chỉ dùng Sonnet (cả luồng mới, subagent), không Opus/Haiku/model khác, trừ khi chính Phúc chọn hoặc yêu cầu. AI không tự đổi được model: chat đang chạy model khác mà Phúc không chọn thì nhắc 1 dòng.
- 🎯 (02.01.2027, Phúc) Mỗi việc chỉ chọn và đọc 2–3 skill, repo, plugin, connector tốt nhất trong kho (được kết hợp), không nạp cả đống. Quy tắc bắt buộc (luật đỏ, an toàn, file lỗi) vẫn đọc đủ.

## ⛔ Làm theo ảnh ref (Phúc, 17.12.2026, BẮT BUỘC)
Trước khi làm theo ảnh ref: phóng to ảnh, lập bảng cho từng thành phần (số lượng, ngang/dọc, kích thước và tỷ lệ, cách mỗi mép, khoảng cách giữa các cái, lớp trong/ngoài, xử lý góc). Số ước từ ảnh ghi là SUY LUẬN; không rõ thì hỏi. Làm xong đối chiếu lại từng dòng với ref.

## [Phúc 25.12.2026] Spec-kit
Tool mới, tính năng nhiều bước, lỗi sửa mãi chưa xong: viết đặc tả trước theo kho KienThucKienTruc `He-thong/skills/spec-kit/SKILL.md`. Việc nhỏ thì không dùng. Kho này công khai: đặc tả không ghi thông tin riêng.

## MCP (01.01.2027)
`MCP/photoshop.jsx` = lệnh tắt cho cầu nối Claude (gói .mcpb đóng ở kho BoToolSketchUp: `MCP/dong_goi_mcp.sh`). Sửa file này thì đóng lại .mcpb. CHƯA chạy trên Photoshop thật.

- Giao diện mặc định "tapchi" (v1.9.0, Phúc 02.01.2027): giống trang Tải bộ tool trên web (nền trắng, Playfair nhúng base64 trong themes.css, nhóm đánh số). CHƯA chạy trên Photoshop thật.
