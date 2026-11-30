# Hướng dẫn chi tiết quy trình sản xuất video 18 bước

Tài liệu này là cẩm nang hướng dẫn thao tác thực tế cho quy trình chuẩn 18 bước sản xuất video của kênh **Minimal Tech Explainer**. Ví dụ thực hành: **How Does a Load Balancer Work?** (Mã tập: `001-load-balancer`). Với video khác, thay mã tập tương ứng.

**Tiêu chuẩn đầu ra:** Video tiếng Anh 3–5 phút, 1920×1080 @ 30 FPS, MP4 H.264, phụ đề SRT, thumbnail 1280×720 và metadata hoàn chỉnh.

---

## Bước 1: Chọn chủ đề và tạo workspace tập mới

- **Môi trường làm việc:** Terminal tại thư mục gốc của project (nơi chứa `package.json`).
- **Phần mềm / Công cụ:** Bash / Git.
- **Tài liệu cần đọc:** `docs/CHANNEL_BRIEF.md` (kiểm tra chủ đề có thuộc 6 content pillars không).
- **Hành động / Lệnh thực hiện:**
  ```bash
  git status
  npm run lint
  mkdir -p content/001-load-balancer/voice content/001-load-balancer/assets
  cp content/templates/research.template.md content/001-load-balancer/research.md
  cp content/templates/script.template.md content/001-load-balancer/script.md
  cp content/templates/storyboard.template.md content/001-load-balancer/storyboard.md
  cp content/templates/metadata.template.md content/001-load-balancer/metadata.md
  cp content/templates/assets-license.template.md content/001-load-balancer/assets-license.md
  cp content/templates/qa.template.md content/001-load-balancer/qa.md
  cp content/templates/analytics.template.md content/001-load-balancer/analytics.md
  ```
- **File đầu ra:** Thư mục `content/001-load-balancer/` chứa 7 file Markdown mẫu và các thư mục media con.
- **Cách kiểm tra:** Chạy `ls content/001-load-balancer/` thấy đủ 7 file mẫu. Nếu file đã tồn tại, không chạy lại lệnh `cp` để tránh ghi đè dữ liệu.
- **Điều kiện chuyển bước:** Workspace đã sẵn sàng và working tree Git sạch.

---

## Bước 2: Nghiên cứu tài liệu kỹ thuật đáng tin cậy

- **Môi trường làm việc:** Trình duyệt web và Claude Chat.
- **Phần mềm / Công cụ:** Google Chrome / Firefox / Claude Chat.
- **Tài liệu cần đọc:** RFC chính thức, engineering blogs (AWS, Cloudflare, Netflix, Uber...), documentation chuẩn của công nghệ.
- **Hành động thực hiện:** Tìm kiếm tài liệu kỹ thuật gốc, ghi chép cơ chế hoạt động, request/response flow và các giới hạn cốt lõi. Không dùng các bài viết SEO tổng hợp thiếu kiểm chứng.
- **File đầu ra:** Các ghi chú kỹ thuật, danh sách link tham chiếu chính thức.
- **Cách kiểm tra:** Mỗi khẳng định kỹ thuật (ví dụ: thuật toán Round Robin, L4 vs L7 load balancing) đều có URL tài liệu đối chiếu.
- **Điều kiện chuyển bước:** Đã thu thập đủ nguồn đáng tin cậy giải thích rõ ràng cơ chế.

---

## Bước 3: Kiểm chứng kỹ thuật và duyệt research.md

- **Môi trường làm việc:** Trình duyệt (Claude Chat) và Text Editor (VS Code / Cursor).
- **Phần mềm / Công cụ:** Claude Chat.
- **Tài liệu cần đọc:** `content/001-load-balancer/research.md`, các link tài liệu gốc.
- **Prompt hỗ trợ (Claude Chat):**
  ```text
  You are a senior systems engineer fact-checking research for a 3-5 minute technical video.
  Review this research draft for topic: How Does a Load Balancer Work?
  Ensure:
  1. Technical accuracy of L4 vs L7 distinctions, health checks, and algorithm trade-offs.
  2. No hand-waving or fabricated performance statistics.
  3. Clear request-response flow steps.
  Output verified entries for research.md in concise English.
  ```
- **Hành động thực hiện:** Điền thông tin vào `content/001-load-balancer/research.md`, đánh dấu trạng thái `Status: Approved`.
- **File đầu ra:** `content/001-load-balancer/research.md` hoàn chỉnh.
- **Cách kiểm tra:** Trả lời được 3 câu hỏi: Video trả lời câu hỏi gì? Luồng hoạt động thế nào? Điểm đánh đổi (trade-off) ở đâu?
- **Điều kiện chuyển bước:** `research.md` được duyệt và chốt phạm vi nội dung (Scope).

---

## Bước 4: Viết, review và duyệt script tiếng Anh

- **Môi trường làm việc:** Claude Chat và Text Editor.
- **Phần mềm / Công cụ:** Claude Chat.
- **Tài liệu cần đọc:** `content/001-load-balancer/research.md`, `docs/CHANNEL_BRIEF.md`.
- **Prompt hỗ trợ (Claude Chat):**
  ```text
  Based on the approved research in research.md, write an English narration script for a 3-5 minute video.
  Target word count: 400-650 words.
  Tone: calm, authoritative, plain English, no filler or hype.
  Format into 5-6 scenes: Hook, Problem, Core Mechanism, Step-by-Step Flow, Failure/Trade-off, Summary.
  Include exact visual cues and technical source notes for each scene.
  ```
- **Hành động thực hiện:** Đọc to script thành tiếng, kiểm tra độ trôi chảy, sửa câu văn gượng gạo, ghi chú phiên âm từ khó trong bảng Pronunciation notes của `script.md`. Đặt trạng thái `Status: Approved`.
- **File đầu ra:** `content/001-load-balancer/script.md`.
- **Cách kiểm tra:** Đọc nhẩm bấm giờ nằm trong khoảng 3 đến 5 phút; không chứa từ ngữ hoa mỹ sáo rỗng.
- **Điều kiện chuyển bước:** Script tiếng Anh đã được phê duyệt nội dung.

---

## Bước 5: Lập storyboard sơ bộ (Preliminary Storyboard)

- **Môi trường làm việc:** Text Editor.
- **Phần mềm / Công cụ:** Markdown Editor.
- **Tài liệu cần đọc:** `content/001-load-balancer/script.md`, `docs/STYLE_GUIDE.md`, `docs/ANIMATION_GUIDE.md`.
- **Hành động thực hiện:** Điền vào `content/001-load-balancer/storyboard.md`. Xác định layout của từng scene (vị trí Client, Server, Load Balancer, Database), hướng mũi tên request/response, nhãn text và các component có sẵn cần tái sử dụng từ `src/components/`. Ở bước này, thời lượng (giây và frame) chỉ là ước tính sơ bộ (preliminary timing).
- **File đầu ra:** `content/001-load-balancer/storyboard.md` (Status: Preliminary / Visual approved).
- **Cách kiểm tra:** Bố cục tuân thủ Safe Zone (80px ngang, 60px dọc); luồng mũi tên rõ ràng; không dùng component chưa có trong repo.
- **Điều kiện chuyển bước:** Storyboard trực quan đã được duyệt trước khi thu âm.

---

## Bước 6: Luyện đọc và thu voice-over theo từng scene

- **Môi trường làm việc:** Phòng thu yên tĩnh / Bàn làm việc với micro.
- **Phần mềm / Công cụ:** Audacity (Desktop Application).
- **Tài liệu cần đọc:** `content/001-load-balancer/script.md` (đặc biệt là bảng Pronunciation notes).
- **Cấu hình Audacity:**
  - Microphone cách miệng 15–20 cm, có màng lọc pop filter.
  - Project Rate: **48000 Hz** (48 kHz).
  - Channels: **1 (Mono)**.
- **Hành động thực hiện:** Thu âm từng scene thành từng file WAV riêng biệt: `01_hook_raw.wav`, `02_problem_raw.wav`, `03_explanation_raw.wav`, `04_flow_raw.wav`, `05_tradeoffs_raw.wav`, `06_summary_raw.wav` trong `content/001-load-balancer/voice/`.
- **File đầu ra:** Các file audio thô trong `content/001-load-balancer/voice/*_raw.wav`.
- **Cách kiểm tra:** Nghe lại bằng tai nghe; không bị méo tiếng (clipping), không có tiếng thở mạnh vào mic, phát âm rõ ràng.
- **Điều kiện chuyển bước:** Đã thu đủ toàn bộ các scene của kịch bản.

---

## Bước 7: Xử lý âm thanh và đo thời lượng thực tế

- **Môi trường làm việc:** Audacity.
- **Phần mềm / Công cụ:** Audacity.
- **Tài liệu cần đọc:** `docs/ASSETS_AND_AUDIO.md`.
- **Chuỗi hiệu ứng chuẩn trong Audacity:**
  1. **Noise Reduction:** Lấy sample tạp âm và giảm nhẹ (Noise reduction: 6–9 dB, Sensitivity: 6, Frequency smoothing: 3).
  2. **Filter Curve EQ / High-pass filter:** Cắt tần số thấp dưới 80 Hz để loại bỏ tiếng ồn nền.
  3. **Compressor:** Threshold: -18 dB, Ratio: 2.5:1, Attack: 20ms, Release: 100ms.
  4. **Loudness Normalization:** Đặt Target Loudness chuẩn YouTube: **-14 LUFS** (hoặc Normalize Peak về -1.0 dB).
  5. Cắt bỏ đoạn im lặng thừa ở đầu và cuối mỗi file (giữ lại khoảng 0.2s đệm tự nhiên).
  6. Xuất WAV: File format **WAV (Microsoft) signed 16-bit PCM, 48000 Hz**.
- **File đầu ra:** `content/001-load-balancer/voice/01_hook.wav`, `02_problem.wav`,...
- **Cách kiểm tra:** Mở thanh công cụ chọn selection trong Audacity, chuyển định dạng hiển thị sang `seconds + milliseconds` và ghi lại chính xác thời lượng của từng file.
- **Điều kiện chuyển bước:** Đã có đầy đủ các file WAV sạch và bảng thời lượng thực tế.

---

## Bước 8: Ghi timecode audio và chuyển đổi sang frame

- **Môi trường làm việc:** Bảng tính (Google Sheets / Excel) hoặc Text Editor.
- **Phần mềm / Công cụ:** Editor / Calculator.
- **Tài liệu cần đọc:** `content/001-load-balancer/voice/*.wav`.
- **Công thức chuyển đổi:**
  $$\text{Frames} = \text{round}(\text{Thời gian tính bằng giây} \times 30)$$
- **Hành động thực hiện:** Nghe từng file WAV, xác định timecode (tính từ giây 0.0 của file đó) nơi giọng đọc nhắc đến từng từ khóa hoặc hành động kỹ thuật. Ghi chú lại thành bảng local frame (30 FPS).
- **File đầu ra:** Bảng ánh xạ âm thanh - frame hoàn chỉnh cho từng scene.
- **Cách kiểm tra:** Tổng số frame của các câu hành động nhỏ không vượt quá tổng frame của file audio.
- **Điều kiện chuyển bước:** Đã có bảng số liệu frame cụ thể cho mọi animation cue.

---

## Bước 9: Chốt storyboard với timing thực tế

- **Môi trường làm việc:** Text Editor.
- **Phần mềm / Công cụ:** Markdown Editor.
- **Tài liệu cần đọc:** Bảng frame từ Bước 8, `content/001-load-balancer/storyboard.md`.
- **Hành động thực hiện:** Cập nhật bảng `Timeline overview` và chi tiết từng scene trong `storyboard.md` với các số liệu duration thực tế. Đánh dấu `Status: Audio-synced`.
- **File đầu ra:** `content/001-load-balancer/storyboard.md` đã đồng bộ timing.
- **Cách kiểm tra:** Cột `Duration (s)` và `Frames in scene` phản ánh đúng file WAV.
- **Điều kiện chuyển bước:** Storyboard đã có thông số thời gian chuẩn xác 100%.

---

## Bước 10: Dựng từng scene Remotion bằng component có sẵn

- **Môi trường làm việc:** Terminal và Visual Studio Code / Claude Code.
- **Phần mềm / Công cụ:** Claude Code CLI / Editor.
- **Tài liệu cần đọc:** `content/001-load-balancer/storyboard.md`, `docs/STYLE_GUIDE.md`, `docs/ANIMATION_GUIDE.md`, `src/components/index.ts`.
- **Prompt hỗ trợ (Claude Code):**
  ```text
  Implement Scene 01 for episode 001-load-balancer in src/compositions/Episode001LoadBalancer/Scene01Hook.tsx.
  Follow content/001-load-balancer/storyboard.md strictly.
  Use sequence-local frames (frame 0 is start of scene). Total duration: 375 frames.
  Reuse existing components from src/components/ (SceneTitle, BaseNode, AnimatedArrow, Packet, Effects).
  Do not invent new color tokens; import tokens from src/theme/.
  Ensure clamp interpolation and safeZone margins.
  ```
- **Hành động thực hiện:** Viết component cho từng scene. Giữ các giá trị layout và token tập trung tại theme.
- **File đầu ra:** Các file scene component (ví dụ: `src/compositions/Episode001LoadBalancer/Scene01Hook.tsx`,...).
- **Cách kiểm tra:** Chạy `npm run lint` không có bất kỳ lỗi linter hoặc TypeScript.
- **Điều kiện chuyển bước:** Toàn bộ các scene đã được lập trình xong cấu trúc giao diện và chuyển động.

---

## Bước 11: Preview và đồng bộ animation với audio đã duyệt

- **Môi trường làm việc:** Terminal và Trình duyệt (Remotion Studio).
- **Phần mềm / Công cụ:** `npm run dev` (Remotion Studio).
- **Tài liệu cần đọc:** `content/001-load-balancer/storyboard.md`.
- **Hành động thực hiện:**
  - Nếu preview kèm âm thanh trực tiếp trong Remotion: copy file WAV sang `public/episodes/001-load-balancer/voice/` và dùng `<Audio src={staticFile("episodes/001-load-balancer/voice/01_hook.wav")} />`.
  - Mở Remotion Studio (`http://localhost:3000`), chọn composition của scene.
  - Kéo timeline (scrub) và nhấn Play. Đối chiếu thời điểm node xuất hiện, packet di chuyển với tiếng nói. Điều chỉnh độ trễ frame nếu cần.
- **File đầu ra:** Mã nguồn các scene đã được tinh chỉnh frame hoàn hảo.
- **Cách kiểm tra:** Khi giọng đọc vang lên từ khóa nào thì hình ảnh tương ứng xuất hiện ngay lập tức (độ trễ dưới 3 frame / 0.1s).
- **Điều kiện chuyển bước:** Từng scene riêng lẻ chạy mượt mà và khớp tiếng.

---

## Bước 12: Ghép master composition và kiểm tra chuyển cảnh

- **Môi trường làm việc:** Editor và Remotion Studio.
- **Phần mềm / Công cụ:** Remotion Studio.
- **Tài liệu cần đọc:** `src/Root.tsx`, các file scene đã dựng.
- **Hành động thực hiện:**
  - Tạo file master composition: `src/compositions/Episode001LoadBalancer/index.tsx`.
  - Sử dụng `<Series>` hoặc các khối `<Sequence>` nối tiếp nhau theo tổng thời lượng từng scene.
  - Đăng ký composition vào `src/Root.tsx` với ID `Episode001LoadBalancer`.
  - Xem thử toàn bộ video từ đầu đến cuối trên Remotion Studio.
- **File đầu ra:** `src/compositions/Episode001LoadBalancer/index.tsx` và `src/Root.tsx`.
- **Cách kiểm tra:** Chạy `npx remotion compositions src/index.ts` thấy ID mới xuất hiện đúng width=1920, height=1080, fps=30 và duration chuẩn.
- **Điều kiện chuyển bước:** Master composition hoạt động trơn tru không có lỗi frame đen hay giật chuyển cảnh.

---

## Bước 13: Thêm nhạc nền và SFX (chọn 1 workflow dứt điểm)

- **Môi trường làm việc:** Editor (Remotion) **HOẶC** Kdenlive (Desktop Application).
- **Phần mềm / Công cụ:** Remotion / Kdenlive.
- **Tài liệu cần đọc:** `docs/ASSETS_AND_AUDIO.md`, `content/001-load-balancer/assets-license.md`.
- **Thực hiện (Chọn 1 trong 2):**
  - **Phương án A (Remotion dứt điểm):** Đặt nhạc nền tại `public/music/` và SFX tại `public/sounds/`. Dùng thẻ `<Audio>` với volume phù hợp (Nhạc nền: `-22 dB` đến `-26 dB`; Voice: `0 dB`; SFX: `-12 dB`). Ghi credit vào `assets-license.md`.
  - **Phương án B (Kdenlive hậu kỳ):** Xuất video animation câm từ Remotion. Import vào Kdenlive (Track V1: Video, A1: Voice, A2: Background Music, A3: SFX). Không bật audio trong Remotion để tránh lặp tiếng.
- **File đầu ra:** Track âm thanh phối trộn hoàn chỉnh đã cân bằng âm lượng.
- **Cách kiểm tra:** Giọng đọc luôn nghe rõ ràng 100%; nhạc nền không át lời; SFX chỉ điểm xuyết khi có packet hoặc warning.
- **Điều kiện chuyển bước:** Âm thanh toàn bài đã hòa trộn cân bằng và có bản quyền minh bạch.

---

## Bước 14: Tạo và hiệu đính phụ đề

- **Môi trường làm việc:** Terminal / Subtitle Editor.
- **Phần mềm / Công cụ:** Faster-Whisper CLI, WhisperX, hoặc Subtitle Edit.
- **Tài liệu cần đọc:** File voice hoàn chỉnh và `content/001-load-balancer/script.md`.
- **Hành động thực hiện:**
  - Tạo file phụ đề từ file voice tổng hợp hoặc từng scene:
    ```bash
    # Ví dụ với whisper / faster-whisper CLI
    whisper audio_full.wav --model medium.en --output_format srt
    ```
  - Mở file `.srt`, đối chiếu từng câu với `script.md`.
  - Hiệu đính chính tả tên công nghệ viết hoa chuẩn: *Redis, NGINX, HAProxy, gRPC, Round Robin, Kubernetes, IP Hash*.
  - Lưu file tại `content/001-load-balancer/001-load-balancer.srt`.
- **File đầu ra:** `content/001-load-balancer/001-load-balancer.srt`.
- **Cách kiểm tra:** Mở file video trong VLC, kéo file SRT vào xem thử; chữ khớp với miệng đọc và không che các node sơ đồ quan trọng.
- **Điều kiện chuyển bước:** File phụ đề SRT chuẩn xác về thời gian và chính tả kỹ thuật.

---

## Bước 15: Render và kiểm tra toàn bộ file MP4

- **Môi trường làm việc:** Terminal và Trình phát video (VLC / MPV).
- **Phần mềm / Công cụ:** Remotion CLI / Kdenlive.
- **Hành động thực hiện:**
  ```bash
  mkdir -p out
  npm run lint
  npx remotion render src/index.ts Episode001LoadBalancer out/001-load-balancer-final.mp4
  ```
  *(Nếu chọn phương án Kdenlive thì render animation câm rồi xuất file final từ Kdenlive sang `out/001-load-balancer-final.mp4`)*.
- **File đầu ra:** `out/001-load-balancer-final.mp4`.
- **Cách kiểm tra:** **Xem từ giây đầu tiên đến giây cuối cùng** của file MP4. Kiểm tra trên cả màn hình máy tính và gửi sang điện thoại xem thử chữ có bị nhỏ hoặc mờ không.
- **Điều kiện chuyển bước:** Video render chuẩn 1080p 30fps không lỗi hình ảnh hay âm thanh.

---

## Bước 16: Tạo thumbnail, tiêu đề, mô tả và chapters

- **Môi trường làm việc:** Claude Chat và Figma / Inkscape / Remotion.
- **Phần mềm / Công cụ:** Claude Chat + Graphic Editor.
- **Tài liệu cần đọc:** `out/001-load-balancer-final.mp4`, `content/001-load-balancer/script.md`.
- **Prompt hỗ trợ (Claude Chat):**
  ```text
  Based on the final approved script and the final rendered MP4 duration, generate YouTube metadata:
  1. 5 compelling, click-worthy but non-clickbait titles.
  2. A concise 2-sentence description summarizing key takeaways.
  3. Search tags and keywords.
  4. Pinned comment to drive engagement.
  Output in format ready for content/001-load-balancer/metadata.md.
  ```
- **Hành động thực hiện:**
  - Thiết kế thumbnail kích thước **1280 × 720** (16:9), độ tương phản cao, ít chữ (2–4 từ), thể hiện trực quan sơ đồ ấn tượng nhất.
  - Mở MP4 cuối, ghi lại chính xác timecode từng chương (Chapters) bắt đầu từ `00:00 - Introduction`.
  - Cập nhật đầy đủ vào `content/001-load-balancer/metadata.md`.
- **File đầu ra:** `content/001-load-balancer/metadata.md` và file ảnh thumbnail `1280x720`.
- **Cách kiểm tra:** Thử thu nhỏ thumbnail về kích thước icon trên điện thoại vẫn nhìn rõ ý chính; timecode chapters khớp chính xác phân cảnh trên MP4.
- **Điều kiện chuyển bước:** Metadata và thumbnail đạt chuẩn chất lượng.

---

## Bước 17: Kiểm tra chất lượng toàn diện (QA)

- **Môi trường làm việc:** Text Editor và Media Player.
- **Phần mềm / Công cụ:** [docs/VIDEO_QA_CHECKLIST.md](VIDEO_QA_CHECKLIST.md).
- **Tài liệu cần đọc:** `docs/VIDEO_QA_CHECKLIST.md`, `content/001-load-balancer/qa.md`.
- **Hành động thực hiện:** Mở `content/001-load-balancer/qa.md`, đối soát từng tiêu chí trong checklist:
  - Tính chính xác kỹ thuật của sơ đồ và thuật toán.
  - Chất lượng giọng đọc, không rè nhiễu, âm lượng đạt chuẩn -14 LUFS.
  - Animation không giật, không lỗi clipping chữ, mũi tên đi đúng chiều.
  - Giấy phép nhạc và font minh bạch (đã ghi vào `assets-license.md`).
  - Toàn bộ MP4 đã được xem kỹ lưỡng.
- **File đầu ra:** `content/001-load-balancer/qa.md` có đầy đủ đánh giá Đạt (Passed).
- **Cách kiểm tra:** Tất cả các ô checkbox trong checklist đều được tích Đạt.
- **Điều kiện chuyển bước:** Video chính thức sẵn sàng để đăng tải.

---

## Bước 18: Đăng YouTube và theo dõi analytics

- **Môi trường làm việc:** Trình duyệt web.
- **Phần mềm / Công cụ:** YouTube Studio (`studio.youtube.com`).
- **Tài liệu cần đọc:** `content/001-load-balancer/metadata.md`, `content/001-load-balancer/001-load-balancer.srt`.
- **Hành động thực hiện:**
  - Upload `out/001-load-balancer-final.mp4`.
  - Nhập Title, Description (kèm link nguồn và chapters), upload Thumbnail.
  - Upload file phụ đề `001-load-balancer.srt` (chọn ngôn ngữ English).
  - Cài đặt danh mục (Category): *Science & Technology* hoặc *Education*.
  - Kiểm tra tab "Checks" không có cảnh báo vi phạm bản quyền (Copyright check: No issues found).
  - Chọn chế độ hiển thị (Unlisted để kiểm tra lần cuối, sau đó Public hoặc Schedule công khai).
  - Ghim (Pin) bình luận tương tác.
  - Sau 48h, 7 ngày và 28 ngày, ghi nhận số liệu CTR, Retention vào `content/001-load-balancer/analytics.md` để rút kinh nghiệm cho tập tiếp theo.
- **File đầu ra:** Video đã xuất bản trên YouTube; dữ liệu trong `content/001-load-balancer/analytics.md`.
- **Cách kiểm tra:** Video phát mượt mà trên ứng dụng YouTube di động với phụ đề chuẩn xác.
