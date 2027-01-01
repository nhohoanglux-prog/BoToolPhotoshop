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
- DanhSoArtboard.jsx v1.1.0: có khung tiến độ và nút "Dừng" (hoặc Esc) khi đang đánh số; dừng là trả file về y như cũ.
- XuatArtboardNen.jsx v1.6.0: nút "Dừng" (hoặc Esc) trong khung tiến độ khi đang xuất; dừng là hủy ngay, không để lại file xuất dở, file PSD vẫn nguyên.
- CheDoNhe.jsx v1.1.0: nút "Dừng" (hoặc Esc) khi đang làm nhẹ / trả ảnh gốc; dừng là file trả về như lúc trước khi chạy, ảnh gốc vẫn nguyên.
- SoTrangTuDong.jsx v1.2.0: sửa lỗi trang bên trái số bị lệch ra giữa, giờ nằm đúng góc trái như sách; bấm "Cập nhật tất cả" có khung tiến độ và nút "Dừng" (hoặc Esc), dừng là trả file về y như cũ.
- SoTrangTuDong.jsx v1.1.0: "Xem trước" giờ chỉ gắn thử số cho vài trang đầu (mặc định 3 trang, thấy được cả trang trái lẫn trang phải) nên rất nhanh; ưng rồi mới bấm "Cập nhật tất cả" để áp cho mọi trang, bấm Hủy là bỏ hết số xem thử.
- SoTrangTuDong.jsx v1.0.1: sửa lỗi "The layer cannot contain text" khi bấm Xem trước / Cập nhật tất cả (số trang trong artboard giờ được tạo như khi bấm công cụ chữ).
- SoTrangTuDong.jsx v1.0.0: tool mới "Số trang tự động" kiểu Canva: gắn số cho mọi artboard theo thứ tự trang, 3 kiểu "01", "Trang 01", "01 / 43" (hoặc tự gõ mẫu), đối xứng như sách (trang trái số ở góc trái, trang phải ở góc phải), bìa không hiện số nhưng vẫn tính là trang 1, chọn trang bắt đầu, số bắt đầu và trang bỏ qua; chỉnh tay 1 số trang (font, cỡ, màu, vị trí) rồi chạy tool, bấm "Cập nhật tất cả" là mọi trang đổi theo. Kiểu được lưu ngay trong file.
- XoayIsometric.jsx v1.6.0: hộp thoại gọn hơn nhiều (bỏ khung minh hoạ to, gom chữ hướng dẫn vào nút "?", các nút xếp sát nhau); lần đầu mở nằm sát bên phải màn hình, thanh tiêu đề luôn nằm trong màn hình để kéo được; nhớ vị trí bạn kéo tới cho lần sau.
- CheDoNhe.jsx v1.0.0: tool mới "Chế độ nhẹ" giúp bớt lag: tạm thay ảnh Smart Object bằng bản nhẹ theo % bạn chọn (thanh trượt), kích thước và vị trí giữ nguyên, ảnh gốc được cất ở thư mục cạnh file; xem RAM Photoshop đang dùng và RAM dự kiến sau khi làm nhẹ; giữ nét artboard đang chọn, nút "Làm nét artboard đang chọn" để đổi sang trang khác; "Trả về đầy đủ tất cả" để lấy lại ảnh gốc.
- XuatArtboardNen.jsx v1.5.0: báo trước nếu file đang ở chế độ nhẹ (ảnh mờ), để bạn trả về đầy đủ rồi mới xuất.
- XoayIsometric.jsx v1.5.0: thêm ô "Khóa khối" (bật sẵn): dựng xong 3 layer được liên kết với nhau và mask dính với ảnh, kéo 1 mặt là cả khối đi theo. Muốn dịch ảnh trong 1 mặt thì bấm tắt biểu tượng xích giữa ảnh và mask, kéo xong bấm lại.
- XoayIsometric.jsx v1.4.0: khối hộp bớt cắt ảnh: thêm ô "Khối theo tỉ lệ ảnh" (bật sẵn, 2 mặt tường giữ trọn ảnh); ảnh gốc vẫn nguyên trong Smart Object và mask không dính vào ảnh nữa, nên dựng xong bạn dùng Move tool (V) kéo ảnh qua lại để chọn phần muốn hiện, khung mặt đứng yên.
- XoayIsometric.jsx v1.3.0: không tự xem trước nữa, chọn xong bấm "Xem trước" mới hiện (vẫn bật lại được ô "Tự xem trước mỗi khi đổi"); thêm nút đổi chỗ ảnh giữa các mặt (Trên ⇄ Trái, Trái ⇄ Phải, Trên ⇄ Phải, Xoay vòng 3 ảnh); mỗi mặt có nút "Xoay ↻" 90° và ô "Lật"; thẻ Xoay 1 ảnh có thêm ô "Lật ngang".
- Panel Tool Launcher v1.4.0: bản mới hiện ngay sau khi đưa lên, không phải chờ ~5 phút như trước (panel hỏi GitHub mã bản mới nhất rồi tải đúng bản đó).
- XoayIsometric.jsx v1.2.0: khối hộp không còn quá to: kích thước tự tính theo 3 ảnh gốc (100% = khối rộng bằng trung bình 3 ảnh), thêm thanh trượt "Độ lớn khối" 10–200% để thu / phóng khi đang xem trước.
- XoayIsometric.jsx v1.1.0: chia 2 thẻ "Xoay 1 ảnh" (chỉ xoay đúng ảnh bạn chọn) và "Dựng khối hộp từ 3 ảnh"; xem trước trực tiếp trên ảnh, bấm "Xong" để giữ, "Hủy" để trả lại như cũ; sửa lỗi khối hộp bị bay lung tung: khối giờ dựng ngay chỗ 3 ảnh đang nằm và gom group tại chỗ (vẫn nằm trong artboard).
- Panel Tool Launcher v1.3.0: hết treo ở "Đang quét thư mục…" khi Photoshop đang Transform hoặc mở hộp thoại; panel báo rõ và tự chạy tiếp khi Photoshop rảnh. Sửa lỗi ghi nhầm "tool mới" cho tool đã có.
- XoayIsometric.jsx v1.0.0: tool mới "Xoay ảnh Isometric": biến ảnh phẳng thành mặt trên / mặt trái / mặt phải theo 10 kiểu góc (isometric 30°, dimetric, trục đo 45°, 30/60, cavalier, cabinet…), giữ Smart Object để sửa lại được, và nút "Dựng khối hộp" từ 3 ảnh.
- XuatArtboardNen.jsx v1.4.0: thêm ô "Tên file" (để trống thì dùng tên file PSD). Xuất có giới hạn MB giờ chỉ xuất 1 lần; nếu vẫn lố thì hỏi bạn có muốn xuất lại nhỏ hơn không, không tự thử lại.
- XuatArtboardNen.jsx v1.3.0: xuất xong có nút "Mở thư mục chứa file" (mở File Explorer, tô sẵn file vừa xuất) và nút "Mở file PDF" / "Mở ảnh đầu tiên".
- XuatArtboardNen.jsx v1.2.0: nút "Chất lượng cao nhất" giờ luôn xuất 300 DPI, chất lượng 12, không giới hạn dung lượng, chỉ 1 lần. Khi có giới hạn MB, script ước tính trước bằng vài trang mẫu nên thường chỉ xuất 1 lần, nhanh hơn nhiều.
- Panel Tool Launcher v1.2.0: thêm khung "Có gì mới" (hiện ghi chú trước khi cập nhật và sau khi cập nhật xong), nhãn MỚI cho tool vừa thêm hoặc vừa cập nhật, link "Có gì mới" ở cuối bảng.
- XuatArtboardNen.jsx v1.1.0: thêm nút "Chất lượng cao nhất" (xuất ngay 300 DPI, JPEG 12, vẫn giữ giới hạn MB nếu có); mặc định DPI cao nhất đổi thành 300.
- Panel Tool Launcher v1.1.0: thêm số phiên bản, ngày cập nhật và nút "⬇ Cập nhật".
- DanhSoArtboard.jsx v1.0.0: bản đầu tiên.
- XuatArtboardNen.jsx v1.0.0: bản đầu tiên.
