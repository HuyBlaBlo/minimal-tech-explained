# Hướng dẫn tài nguyên, thu âm và phụ đề

## 1. Vị trí lưu trữ file media

Để đảm bảo tính tổ chức và hiệu năng khi render bằng Remotion, phân định rõ ràng giữa **tài nguyên nguồn** và **tài nguyên phục vụ render**:

| Loại tài nguyên | Vị trí lưu trữ | Mục đích |
|---|---|---|
| Kịch bản, research, storyboard, checklist | `content/NNN-topic/` | Hồ sơ sản xuất Markdown |
| WAV gốc và file xử lý Audacity | `content/NNN-topic/voice/` | Lưu trữ file âm thanh gốc chất lượng cao |
| SVG, vector, icon, diagram thô riêng của tập | `content/NNN-topic/assets/` | Asset nguồn chưa qua xử lý bundle |
| Voice phục vụ render Remotion (`staticFile`) | `public/episodes/NNN-topic/voice/` | File WAV nén/sạch để Remotion đọc |
| Nhạc nền dùng chung | `public/music/` | Các bài nhạc nền có bản quyền |
| Hiệu ứng âm thanh (SFX) dùng chung | `public/sounds/` | Tiếng click, pop, packet, warning |
| Video thành phẩm đã render | `out/` | File MP4 xuất bản (không commit lên Git) |

> **Nguyên tắc cốt lõi:** Hàm `staticFile()` của Remotion chỉ có thể truy cập các tệp nằm trong thư mục `public/`. Không cố gắng truyền đường dẫn tương đối trỏ ngược vào thư mục `content/`. File gốc trong `content/` đóng vai trò là backup an toàn.

## 2. Quy trình thu âm và xử lý voice-over (Audacity)

Kịch bản quyết định nội dung, nhưng bản thu âm thực tế mới là thước đo căn chỉnh khung hình (timing reference).

### Thiết lập phòng thu và Audacity
1. Chốt và duyệt `script.md` trước khi bấm máy thu âm chính thức.
2. Phòng thu yên tĩnh, micro cách miệng khoảng 15–20cm, dùng pop-filter để hạn chế tiếng bật hơi (plosives).
3. Thiết lập thông số dự án trong Audacity:
   - **Sample Rate:** `48000 Hz` (48 kHz).
   - **Channels:** `1 (Mono)` — giúp âm lượng tập trung và file nhẹ, đồng đều ở hai tai nghe.
4. Thu từng đoạn riêng biệt tương ứng với từng scene (ví dụ: `01_hook.wav`, `02_problem.wav`,...). Cách này giúp khi cần đọc lại một câu sai, ta chỉ cần thu lại đúng scene đó mà không làm hỏng timing của cả video.

### Chuỗi xử lý âm thanh chuẩn (DSP Chain)
1. **Noise Reduction:** Bôi đen 1–2 giây tạp âm phòng trống để lấy Noise Profile. Áp dụng Noise Reduction nhẹ: `6–9 dB`, `Sensitivity: 6`, `Frequency smoothing: 3`. Không khử quá mạnh gây méo giọng (robotic sound).
2. **High-pass filter / Low Roll-off:** Cắt tần số thấp dưới 80 Hz để loại bỏ tiếng rung bàn hoặc ù gió điều hòa.
3. **Compressor:** Cân bằng khoảng cách âm lượng giữa từ nói nhỏ và từ nhấn mạnh (Threshold `-18 dB`, Ratio `2.5:1`, Attack `20ms`, Release `100ms`).
4. **Loudness Normalization:** Đưa mức âm lượng trung bình về chuẩn YouTube: **-14 LUFS** (dung sai $\pm 1$ LUFS, True Peak không quá `-1.0 dB`).
5. **Cắt tỉa (Trimming):** Xóa các khoảng im lặng chết ở đầu và cuối file, giữ lại 0.2 giây tự nhiên.
6. **Xuất file:** Export sang **WAV (Microsoft) signed 16-bit PCM, 48000 Hz**.

## 3. Chuyển đổi thời lượng voice sang Frame (30 FPS)

Tại tốc độ khung hình chuẩn của kênh (**30 FPS**):
$$\text{Số frames} = \text{round}(\text{Thời lượng tính bằng giây} \times 30)$$

- Ví dụ: File `01_hook.wav` dài `12.4` giây $\to$ Số frame $= \text{round}(12.4 \times 30) = 372$ frames. Ta thường làm tròn lên `380` hoặc `390` frames để có khoảng đệm 0.5 giây cho chuyển cảnh mượt mà.
- Xác định rõ các mốc hành động (narration cues): Nghe trong Audacity thấy từ khóa xuất hiện ở giây thứ `3.2` $\to$ Frame hành động $= \text{round}(3.2 \times 30) = 96$ (local frame của scene).

### Cách xử lý khi thu âm lại một câu (Re-recording)
Nếu phát hiện một câu đọc sai và phải thu âm lại:
1. Chỉ ghi âm và xuất lại đúng file WAV của scene bị lỗi.
2. Đo lại độ dài WAV mới trong Audacity và cập nhật lại `durationInFrames` của riêng scene đó.
3. Nhờ kiến trúc Remotion sử dụng `<Series>` hoặc sequence theo biến độ dài, các scene phía sau sẽ tự động trôi theo thời lượng mới mà **không bị xô lệch bất kỳ animation cue nội bộ nào**.

## 4. Hai phương án hoàn thiện âm thanh (Audio Finishing Workflows)

Để tránh hiện tượng chèn âm thanh hai lần (duplicate audio) dẫn đến vang, vọng hoặc lệch tiếng, hãy chọn **duy nhất một phương án**:

### Phương án A: Trực tiếp trong Remotion (Khuyến nghị cho tự động hóa)
- Copy toàn bộ WAV đã đo đạc vào `public/episodes/NNN-topic/voice/`.
- Nhạc nền đặt trong `public/music/`, SFX đặt trong `public/sounds/`.
- Sử dụng thẻ `<Audio>` của Remotion:
  ```tsx
  import { Audio, staticFile } from "remotion";

  // Voice narration: 100% volume
  <Audio src={staticFile("episodes/001-load-balancer/voice/01_hook.wav")} volume={1.0} />

  // Background music: hạ nhỏ âm lượng (-22dB đến -26dB, tương đương 0.05 - 0.08)
  <Audio src={staticFile("music/calm-tech-ambient.mp3")} volume={0.06} loop />
  ```
- File render xuất ra từ Remotion là bản hoàn chỉnh có đầy đủ âm thanh.

### Phương án B: Hậu kỳ bằng Kdenlive (Cho kiểm soát waveform trực quan)
- Trong Remotion, **không chèn audio** (hoặc chỉ chèn để preview căn frame, sau đó tắt trước khi render).
- Chạy lệnh render xuất video animation câm: `out/NNN-topic-animation.mp4`.
- Mở Kdenlive, thiết lập Project Profile: **1080p 30 FPS**.
- Sắp xếp các track:
  - `V1`: Video animation từ Remotion.
  - `A1`: Voice narration (các file WAV theo thứ tự).
  - `A2`: Background music (có bộ lọc Gain/Volume tự động ducking khi có giọng đọc).
  - `A3`: Sound effects (SFX).
- Xuất file cuối từ Kdenlive: định dạng **MP4 H.264 / AAC 320kbps**.

## 5. Tạo và hiệu đính phụ đề (Subtitles)

1. **Sinh phụ đề tự động:** Dùng file âm thanh tổng hợp chạy qua Faster-Whisper, WhisperX hoặc Subtitle Edit để sinh file `.srt`.
2. **Hiệu đính chính tả chuyên ngành:** Whisper thường nhận diện sai các thuật ngữ kỹ thuật viết tắt. Cần rà soát và sửa thủ công:
   - Viết hoa đúng chuẩn: *Kubernetes, NGINX, HAProxy, Envoy, Redis, PostgreSQL, gRPC, WebSocket, TCP/IP, Round Robin, Least Connections*.
3. **Căn chỉnh nhịp hiển thị:** Mỗi dòng phụ đề không nên dài quá 35–40 ký tự; chia câu tự nhiên theo hơi thở.
4. **Lựa chọn phân phối:**
   - **Upload phụ đề rời (Closed Captions - khuyến nghị):** Tải file `.srt` lên YouTube Studio. Giúp video chuyên nghiệp, người xem có thể bật/tắt và hỗ trợ SEO tìm kiếm trên YouTube.
   - **Burn-in subtitle (Phụ đề gắn chết vào video):** Chỉ dùng nếu muốn định dạng chữ nghệ thuật trong Remotion. Tuyệt đối không bật cả burn-in lẫn phụ đề rời của YouTube cùng lúc để tránh che khuất màn hình.

## 6. Quản lý giấy phép và bản quyền (Licensing)

- Ưu tiên tối đa các sơ đồ hệ thống tự vẽ bằng code component SVG trong Remotion.
- **Font chữ:** Inter và JetBrains Mono được nhúng thông qua `@remotion/google-fonts` (giấy phép mã nguồn mở OFL - Open Font License).
- **Nhạc nền & SFX:** Chỉ lấy từ **YouTube Audio Library** hoặc các thư viện bản quyền thương mại rõ ràng (Pixabay, FreePD...).
- Ghi chép đầy đủ vào `content/NNN-topic/assets-license.md`: Tên file, nguồn gốc, tác giả, loại giấy phép, điều kiện thương mại và yêu cầu ghi công (attribution).
