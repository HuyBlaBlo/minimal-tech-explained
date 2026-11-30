# Checklist kiểm tra video trước khi đăng

Áp dụng cho **file MP4 cuối cùng đã render**, không chỉ preview trong Remotion Studio. Lưu kết quả và lỗi cụ thể vào `content/NNN-topic/qa.md`.

## 1. Nội dung kỹ thuật

- [ ] Video trả lời đúng một câu hỏi trung tâm được nêu ở phần Hook.
- [ ] Các khái niệm, kiến trúc mạng, thuật toán và luồng request/response đều chính xác.
- [ ] Mọi khẳng định kỹ thuật quan trọng đều có nguồn kiểm chứng; không đưa số liệu benchmark bịa đặt.
- [ ] Phân định rõ giữa nguyên lý tổng quát (general principle) và triển khai cụ thể của một sản phẩm (implementation detail).
- [ ] Các cảnh mô phỏng lỗi (fault injection / failure scenario) thể hiện đúng nguyên nhân, vị trí đứt gãy và phản hồi của hệ thống.

## 2. Kịch bản, giọng đọc và đồng bộ thời gian (Voice-Sync)

- [ ] Hook hấp dẫn, đi thẳng vào vấn đề; không có đoạn mở đầu lê thê hay lặp ý.
- [ ] Lời thoại tiếng Anh tự nhiên, phát âm chuẩn các thuật ngữ chuyên ngành (đã kiểm tra bảng pronunciation notes).
- [ ] Giọng đọc sạch sẽ: không bị clipping méo tiếng, không có tiếng thở mạnh, không lẫn tạp âm môi trường.
- [ ] Âm lượng đạt chuẩn YouTube: mức trung bình khoảng **-14 LUFS** (True Peak dưới -1.0 dB).
- [ ] **Đồng bộ thời gian:** Mọi phần tử thị giác (node, mũi tên, packet) xuất hiện đúng thời điểm lời nói nhắc đến (độ trễ dưới 0.1 giây / 3 frame).
- [ ] Cuối mỗi scene có khoảng đệm 0.3–0.5s vừa đủ, không bị cắt cụt giọng đọc khi chuyển cảnh.

## 3. Hình ảnh và animation trong Remotion

- [ ] Thông số kỹ thuật đúng chuẩn: **1920 × 1080**, **30 FPS**, tỷ lệ **16:9**.
- [ ] Toàn bộ thành phần nằm trong Safe Zone (80px ngang, 60px dọc theo `LAYOUT.safeZone`).
- [ ] Không có chữ, card hay nhãn kết nối bị tràn viền, cắt xén hoặc đè lên nhau.
- [ ] Cỡ chữ và độ tương phản đủ rõ ràng khi xem ở kích thước thu nhỏ trên màn hình điện thoại di động.
- [ ] Mũi tên và gói tin di chuyển (Packets) đi đúng hướng từ điểm phát đến điểm nhận, bám đúng đường line kết nối.
- [ ] Hiệu ứng (Fade, Scale, Glow, Shake) mượt mà, kết thúc dứt khoát, không gây giật lag hay nhấp nháy màn hình.
- [ ] Không có khung hình rỗng (black frames) bất thường ở điểm giao giữa các scene.

## 4. Âm thanh, hiệu ứng và phụ đề

- [ ] Giọng đọc voice-over luôn nghe rõ ràng 100%, không bị tiếng nhạc nền hay SFX lấn át.
- [ ] Hiệu ứng âm thanh (SFX) được dùng có tiết chế, ăn khớp với chuyển động của packet hoặc tín hiệu cảnh báo.
- [ ] **Không bị lặp âm thanh (No Duplicate Audio):** Đã kiểm tra chỉ có duy nhất một luồng voice được xuất trong file MP4 cuối (không bật đồng thời ở cả Remotion và phần mềm dựng ngoài).
- [ ] Phụ đề SRT khớp chính xác thời gian phát âm; tên công nghệ viết hoa đúng chuẩn chính tả.
- [ ] Không hiển thị cùng lúc cả phụ đề gắn chết (burn-in) lẫn phụ đề rời trên YouTube Player.

## 5. Bản quyền và tính pháp lý (Licensing)

- [ ] Toàn bộ hình ảnh, icon, font chữ và nhạc nền đều có quyền sử dụng thương mại hợp pháp.
- [ ] Đã hoàn thành bảng kê khai tài nguyên và nguồn gốc trong `content/NNN-topic/assets-license.md`.
- [ ] Đã đưa các yêu cầu ghi công (attribution) bắt buộc vào phần mô tả của video.
- [ ] Không sử dụng logo hoặc nhãn hiệu của bên thứ ba trái phép ngoài phạm vi minh họa công bằng (fair use).

## 6. Kiểm tra file MP4 cuối và chuẩn bị xuất bản

- [ ] **Đã xem từ giây đầu tiên đến giây cuối cùng** của file `out/NNN-topic-final.mp4` bằng trình phát ngoại tuyến (VLC/MPV).
- [ ] Đã chuyển video sang điện thoại để kiểm tra trải nghiệm người xem thực tế.
- [ ] Thumbnail 1280×720 sắc nét, độ tương phản cao, chữ ngắn gọn (2–4 từ), truyền tải đúng nội dung cốt lõi.
- [ ] Tiêu đề và mô tả sẵn sàng trong `content/NNN-topic/metadata.md`.
- [ ] Mốc thời gian các chương (Chapters) được đo đạc trực tiếp từ file MP4 cuối (bắt đầu bằng `00:00 - Introduction`).
- [ ] Kiểm tra tab Copyright Checks trên YouTube Studio báo xanh (No copyright issues found).
- [ ] Toàn bộ file source, WAV gốc, SRT và tài nguyên đã được lưu trữ và backup an toàn theo hướng dẫn Git & Backup.

> **Quy tắc phê duyệt:** Chỉ chuyển trạng thái `qa.md` sang **Passed / Ready to Publish** khi tất cả các tiêu chí bắt buộc ở trên đều được kiểm tra đạt yêu cầu.
