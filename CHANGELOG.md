# Nhật ký cập nhật

## 2027-01-02
- Panel Tool Launcher v1.9.0: giao diện mới "Chữ lớn" giống trang tải trên web: nền trắng, chữ Playfair, nhóm đánh số.

## 2027-01-01
- MCP 3.0 cho Photoshop (MCP/photoshop.jsx): Claude Desktop sửa file đang mở bằng lệnh tắt; cầu nối ở kho BoToolSketchUp MCP/.

## 2026-12-26
- Quy trình: chỉ dùng Sonnet, trừ khi Phúc tự chọn model khác (Phúc dặn).
- ThuocDo.jsx v1.0.0: tool mới "Thước đo": kéo một đoạn bằng thước Ruler (hoặc chấm điểm bằng Pen) rồi bấm tool là số đo nằm ngay trên đoạn thẳng; 4 kiểu thể hiện (Chấm và nhãn, Nét kiến trúc, Mũi tên, Thước vạch); tỷ lệ 1/N, theo đoạn đã biết, cỡ giấy hoặc pixel; chấm nhiều điểm thì ra từng đoạn và tổng.

## 2026-12-25
- Quy trình: tool mới/tính năng lớn viết đặc tả trước (spec-kit bản gọn), xem CLAUDE.md.

## 2026-12-14
- BrushMauNuoc.jsx v1.0.1: brush được chép sẵn vào Documents\Adobe\BoToolBrush, không cần giải nén tay.
- BrushMauNuoc.jsx v1.0.0: tool mới "Brush màu nước & mây": bấm vào hình là chọn ngay brush (20 màu nước, 16 mây). Cần giải nén thư mục _Brush (gửi riêng) vào thư mục tool.

## 2026-12-13
- Panel Tool Launcher v1.8.0: giao diện mặc định mới "Trắng tinh tế" (kiểu Apple): nền trắng, nét mảnh, bớt chữ thừa.
- Panel Tool Launcher v1.7.0: giao diện mới dạng thẻ, chọn được 5 chủ đề (Theo Photoshop, Giấy ấm, Đêm tím, Trắng đen, Bản vẽ xanh) bằng chấm màu cuối bảng; thêm mục "Giới thiệu".

## 2026-12-12
- RaiCay.jsx v1.0.0: tool mới "Rải cây mặt bằng": khoanh mảng xanh rồi bấm, rải tán cây tròn, cụm lá mờ và nền cỏ chấm caro; chỉnh cỡ tán, mật độ, đổi cách rải.

## 2026-11-26
- XuatArtboardNen.jsx v1.7.0: xuất xong tự mở File Explorer và bôi chọn đúng file vừa xuất (sửa lỗi chỉ mở thư mục mà không chọn file); tên file tự gắn ngày giờ (ví dụ "Port_2026-11-26_10h43.pdf", JPG/PNG thì vào thư mục riêng cùng tên) để không trùng, dễ tìm; bảng kết quả ghi rõ tên và đường dẫn đầy đủ, có nút "Chép đường dẫn". Tắt được 2 việc này bằng ô trong phần "Lưu vào".
- Bộ tool Photoshop giờ chỉ chứa tool Photoshop: plugin SketchUp "Mặt bằng xiên" đã chuyển sang kho riêng BoToolSketchUp (chia sẻ cho ai thì người đó chỉ nhận đúng bộ của phần mềm đó).
- SketchUp Mặt bằng xiên v1.1.0: tự cập nhật như panel Photoshop: mở công cụ là tự kiểm tra, có bản mới thì hiện khung "🔔 Có bản mới", bấm "⬇ Cập nhật ngay" rồi tắt mở lại SketchUp; link "Kiểm tra cập nhật" để kiểm tra tay.
- HatAnh.jsx v1.0.0: tool mới "Hạt ảnh": phủ 1 lớp hạt nhẹ như ảnh phim (hợp ảnh nền tối) hoặc vân giấy vẽ (hợp ảnh nền sáng), chỉnh lượng hạt, độ mềm, độ đậm; dùng cho ảnh mặt bằng xiên xuất từ SketchUp.
- SketchUp Mặt bằng xiên v1.0.0: plugin SketchUp mới (cài bằng file MatBangXien.rbz): biến mô hình thành ảnh mặt bằng xiên kiểu axonometric: chọn cao độ cắt (gõ số, bấm vào mô hình, hoặc nhiều tầng), góc xiên 15–75° hay tự gõ, hướng đổ, xoay mặt bằng; 8 kiểu hiển thị (nền đen cắt trắng như ref, vẽ tay chì, bút bi xanh...), xuất PNG.
- KeDuongGiong.jsx v1.1.0: thêm nút "Xoá hết đường gióng" (xoá mọi đường gióng của artboard đang chọn hoặc tất cả, kể cả đường bạn tự kéo tay, khỏi kéo từng cái ra ngoài); xoá nhanh không mở hộp thoại: giữ phím Shift rồi bấm tool là xoá sạch đường gióng cả file (Ctrl+Z để lấy lại).
- KeDuongGiong.jsx v1.0.0: tool mới "Đường gióng artboard": bấm biểu tượng là kẻ đường gióng để canh bố cục: đường giữa (chia đôi), chia 3 ngang, chia 3 dọc, lưới 3x3 hoặc tất cả; rê chuột vào biểu tượng mới hiện tên; áp cho artboard đang chọn hoặc tất cả artboard; Hủy là trả như cũ.
- Panel Tool Launcher v1.6.0: mỗi tool có icon riêng. Thêm bảng "Thanh Tool" chỉ có icon của các tool bạn ghim (chuột phải vào tool trong Tool Launcher → Ghim lên Thanh Tool); kéo dính vào cạnh nào cũng được, tự xếp ngang hoặc dọc, rê chuột hiện tên. Cần tắt và mở lại Photoshop một lần sau khi cập nhật.

## 2026-11-25
- SoTrangTuDong.jsx v1.7.0: màu số "Tự động" (bật sẵn): đo nền ngay chỗ đặt số trên từng trang, nền sáng thì số đen, nền tối thì số trắng; tắt ô "Tự động" để dùng 1 màu cố định như cũ.
- SoTrangTuDong.jsx v1.6.0: ĐÃ TÌM RA lỗi số trang trái nằm giữa: Photoshop hiểu sai một kiểu câu lệnh chọn trái/giữa/phải nên "trái" bị đọc thành "giữa". Đã sửa, số trang chẵn giờ nằm đúng góc trái; bỏ bảng thông tin kiểm tra.
- XoayIsometric.jsx v1.6.1: sửa cùng loại lỗi đó ở chỗ chọn mặt Trên/Trái/Phải (chọn "Trên" có thể bị hiểu thành "Phải").
- SoTrangTuDong.jsx v1.5.2: bảng "Thông tin kiểm tra" chi tiết hơn (vị trí điểm ảnh thật của số, layer nào đang được dời, mọi layer chữ cùng số trong file) để tìm đúng lỗi số trang trái nằm giữa.
- SoTrangTuDong.jsx v1.5.1: font mặc định Montserrat (máy không có thì Arial); khi mở tool, nếu tìm thấy số trang cũ do bản trước tạo thừa (thường là số nằm giữa trang trái) thì hỏi bạn có xoá không.
- SoTrangTuDong.jsx v1.5.0: bỏ ô "Đối xứng trang đôi", thay bằng 2 ô chọn vị trí riêng: "Trang chẵn" (mặc định Dưới trái) và "Trang lẻ" (mặc định Dưới phải), tính theo số trang hiện trên trang.
- SoTrangTuDong.jsx v1.4.1: tự xoá các số trang cũ bị sót NGOÀI artboard từ những lần chạy trước (chúng hiện đè ở giữa trang trái mà tool không thấy); số mới luôn nằm trên cùng, trực tiếp trong artboard; "Gỡ hết số" xoá luôn số sót.
- SoTrangTuDong.jsx v1.4.0: sửa lỗi số trang trái nằm giữa theo số liệu bạn gửi: tool dời số rồi đo lại xem số thật sự đi tới đâu, tự chỉnh cho tới khi đúng góc; bảng "Thông tin kiểm tra" chỉ hiện khi số còn lệch.
- SoTrangTuDong.jsx v1.3.1: bấm "Xem trước" sẽ hiện thêm một bảng "Thông tin kiểm tra" (vị trí artboard và số trang của trang trái), bạn chụp gửi lại để tìm đúng lỗi số trang trái nằm giữa.
- SoTrangTuDong.jsx v1.3.0: đổi hẳn cách đặt số: dùng lệnh Align của Photoshop canh theo chính artboard (như bấm canh trái/phải, canh dưới) rồi dời vào đúng lề, nên số ở trang trái phải nằm góc trái.
- Panel Tool Launcher v1.5.0: bấm tool thì bảng tự ẩn cho đỡ che màn hình, tool chạy xong bảng tự hiện lại. Tắt được bằng ô "Tự ẩn bảng khi chạy tool" ở cuối bảng. Cần tắt và mở lại Photoshop một lần sau khi cập nhật.
- SoTrangTuDong.jsx v1.2.1: sửa tiếp lỗi số ở trang trái nằm giữa: số được tạo sẵn ở đúng góc và canh lề ngay từ đầu, dời bằng cách khác rồi tự kiểm tra lại; nếu còn lệch tool báo và ghi nhật ký SoTrang_nhatky.txt ra Desktop để gửi lại.

(Dòng cũ hơn: lich-su/CHANGELOG-cu.md)
