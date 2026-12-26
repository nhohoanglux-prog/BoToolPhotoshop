# Đặc tả: Thước đo (ThuocDo.jsx, nhóm Artboard)

Trạng thái: chờ Phúc chọn 1 trong 4 kiểu (26.12.2026).

**Làm gì:** kéo một đoạn, hoặc chấm nhiều điểm, trên ảnh thì có đoạn thẳng kèm số đo nằm trên đó.

**Cách dùng**
1. Kéo bằng công cụ Ruler (Photoshop cho đọc 2 đầu thước qua thuộc tính `rulerPoints` của document: điểm đầu và điểm thứ ba),
   hoặc chấm bằng Pen (Work Path): 2 điểm = 1 đoạn, nhiều điểm = chuỗi từng đoạn + tổng.
2. Bấm tool: bảng nhỏ hiện số, chọn tỷ lệ / đơn vị / cỡ chữ, bấm "Đặt số đo".
3. Không có thước lẫn path: tool tự chọn Ruler và nhắc kéo.

**Tỷ lệ:** 1/N theo DPI của file; hoặc theo đoạn đã biết chiều dài; hoặc cỡ giấy (cm, mm), px. Nhớ theo từng file.

**Xong là khi:** mỗi số đo là một nhóm layer riêng trong đúng artboard, 1 bước Ctrl+Z, màu tự đen/trắng theo nền, chữ xoay theo đoạn và không bị ngược.

**Suy luận, chưa kiểm trên Photoshop thật:** `rulerPoints` ở bản 2021/2022, đơn vị trả về, toạ độ khi có artboard.
Nguồn: community.adobe.com/questions-712/measure-tool-ruler-in-javascript-1147720 ; forums.creativeclouddeveloper.com/t/measure-points-of-ruler-tool/11575
