# Đặc tả: Thước đo (2_ThuMucTool/ThuocDo.jsx, nhóm Đo đạc)

Phúc chọn 26.12.2026: "cái số 3 đi, hoặc cho nhiều lựa chọn thể hiện" → làm cả 4 kiểu, mặc định kiểu 3 (Chấm và nhãn).

## Làm gì
Kéo một đoạn (Ruler), hoặc chấm điểm (Pen), bấm tool thì có đoạn thẳng kèm số đo nằm trên đó.

## Nguồn điểm
- Ruler: thuộc tính `rulerPoints` của document → `points` (danh sách); phần tử 0 và 2 là hai đầu, mỗi cái có `x`, `y` (unit double).
- Pen: Work Path đọc bằng AM `Path/WrPt` → `pathContents`/`pathComponents`/`subpathListKey`/`points`/`anchor`. 2 điểm = 1 đoạn, nhiều điểm = chuỗi.
- Hàm đổi đơn vị chung: `#Pxl` giữ nguyên; đơn vị khoảng cách (điểm 1/72 inch) nhân độ phân giải / 72.
- Có cả hai: theo công cụ đang cầm (`app.currentTool` chứa "pen"/"Pen" → Pen; còn lại ưu tiên Ruler). Đổi được bằng ô "Lấy từ".
- Không có nguồn nào: tự chuyển `app.currentTool = 'rulerTool'`, nhắc ngắn cách dùng rồi thoát.
- Đoạn ngắn hơn 1 px thì bỏ.

## Tỷ lệ (hàm thuần, thử được bằng node)
- `scale`: 1/N theo DPI: mm thật = px / dpi * 25.4 * N. Có sẵn 1/50 1/100 1/200 1/500 và ô tự gõ N.
- `known`: gõ chiều dài thật của ĐOẠN ĐANG ĐO + bấm "Khóa tỷ lệ" → lưu mm/px (và dpi lúc khóa) cho file; lần sau mở tool dùng luôn. Nhiều điểm thì đoạn đầu tiên.
- `paper`: cỡ trên giấy (N = 1). `px`: đếm pixel.
- Đơn vị m (2 số lẻ), cm (1), mm (0), px (0); số lẻ sửa được.
- Nhớ: theo file trong XMP (như SoTrangTuDong, namespace riêng `http://ns.botoolphotoshop/thuocdo/1.0/`), dự phòng customOptions.

## 4 kiểu (lấy theo ảnh nháp 1 đến 4; W = bề dày nét, F = cỡ chữ, đều px)
1. Nét kiến trúc: nét chính ló ra 1×F×0.5 hai đầu, gạch chéo 45° dài F×0.7 dày W×2, số nằm trên nét, cách nét 0.35F.
2. Mũi tên: hai vạch chặn cao F×1.3, mũi tên đặc dài 0.7F rộng 0.45F, số nằm trong khe giữa nét; phông Courier New nếu có.
3. Chấm và nhãn (mặc định): nét, chấm tròn đường kính 0.5F có viền tương phản, số trong nhãn bo tròn cao 1.6F, rộng = chữ + 1.6F. Nhãn màu mực, chữ màu ngược lại.
4. Thước vạch: vạch chia theo bước đẹp (1, 2, 5 × 10^k) sao cho ≤ 20 vạch và cách nhau ≥ 0.3F; vạch lớn mỗi 5 bước có số; tổng ở cuối.
- Đoạn ngắn hơn nhãn: số (kiểu 2, 3) chuyển lên trên nét.
- "Dời ra" (px, mặc định 0, cho phép số âm): dời đường đo vuông góc với đoạn, khi khác 0 thì có hai nét dóng từ điểm gốc.
- Chuỗi: từng đoạn một số. Các điểm thẳng hàng (lệch ≤ 0.5% tổng) thì thêm đường tổng ở ngoài, cách 1.8F; không thẳng hàng thì tổng hiện trong bảng và tên nhóm.
- Chữ xoay theo đoạn, không bao giờ ngược đầu (góc trong [-90, 90), đoạn đứng đọc từ dưới lên).

## Vẽ
- Hình học do hàm thuần `buildDim(pts, opt)` trả về `{shapes:[{name, ink:'main'|'contrast', polys:[[ [x,y],… ]]}], labels:[{text,x,y,angle,ink,size,anchor}]}`; không gọi API Photoshop trong đó. Nét = tứ giác mỏng; tròn = đa giác 32 cạnh.
  Hai lượt: đo bề rộng chữ thật trước, truyền vào `opt.textW(text,size)`.
- Mỗi shape = 1 Solid Color fill layer có vector mask (ghi Work Path bằng AM rồi `Mk contentLayer`), để sửa màu được và nét sắc. Poly chồng nhau phải ra hợp (union), không thủng.
- Chữ = layer chữ sống, canh tâm đúng (x,y) bằng cách đo bounds rồi dời có phản hồi (chép cách của SoTrangTuDong: makeTextLayer, measureLayer, moveLayerBy).
- Tất cả nằm trong 1 group "Đo 16.80 m", đặt trên cùng artboard chứa trung điểm (không có artboard thì trên cùng file).
- Màu tự động: đo độ sáng nền quanh nhãn (cách bgLuminance), ≥ 140 → mực đen, dưới → trắng. Hoặc chọn Đen / Trắng.
- Trả Work Path của Phúc về như cũ sau khi vẽ (nếu nguồn là Pen hoặc file đang có Work Path).

## Bảng
Gọn, trong 1 cửa sổ thấp, nhớ vị trí (placeWindow). Hàng: Đo được (số + px) / Kiểu (4 radio) / Lấy từ / Tỷ lệ / Đơn vị + số lẻ / Chữ, nét, dời ra, màu / Đặt số đo, Hủy.
Đổi gì thì vẽ lại ngay (quay về history lúc mở rồi suspendHistory), lỗi hiện thành chữ trong bảng. Hủy/Esc trả file như cũ. Đặt số đo = 1 bước Ctrl+Z.
Cỡ chữ mặc định = 1.1% cạnh dài artboard hoặc file, nét = F/12, tối thiểu 1.

## Xong là khi
Toán đúng (thử node), 4 kiểu ra đúng nháp (vẽ SVG từ `buildDim`), chạy trọn trong mock không lỗi, không có `?:` lồng thiếu ngoặc, ES3.

## Suy luận, chưa kiểm trên Photoshop thật
`rulerPoints` ở bản 2021/2022, đơn vị trả về, gốc toạ độ khi file có artboard.
Nguồn: community.adobe.com/questions-712/measure-tool-ruler-in-javascript-1147720 ; forums.creativeclouddeveloper.com/t/measure-points-of-ruler-tool/11575
