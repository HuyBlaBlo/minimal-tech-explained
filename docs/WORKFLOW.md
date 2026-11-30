# Quy trình sản xuất video — Tổng quan

Tài liệu này mô tả quy trình chuẩn hóa **18 bước thực hiện cho mỗi video** của kênh Minimal Tech Explainer. Một project Remotion dùng chung cho cả kênh; mỗi video có một thư mục nội dung riêng. Hướng dẫn chi tiết từng thao tác, công cụ và prompt có trong [VIDEO_PRODUCTION_STEP_BY_STEP.md](VIDEO_PRODUCTION_STEP_BY_STEP.md).

## Tiêu chuẩn đầu ra

- Video tiếng Anh, không lộ mặt, chủ đề công nghệ / System Design.
- Thời lượng mục tiêu: **3–5 phút**, xác định bằng **voice-over thực tế**.
- Video: **1920 × 1080**, **30 FPS**, **MP4 H.264**.
- Thumbnail: **1280 × 720**. Subtitle: **SRT** (nếu dùng phụ đề rời).
- Nội dung kỹ thuật phải được kiểm chứng; animation phải đồng bộ chính xác với lời thoại.

## Quy trình chuẩn 18 bước (Canonical Production Workflow)

| Bước | Tên công việc | Công cụ chính | Đầu vào | Đầu ra |
|---|---|---|---|---|
| **1** | Chọn chủ đề và tạo workspace tập mới | Terminal / Bash | Mã tập `NNN-topic` | `content/NNN-topic/` |
| **2** | Nghiên cứu tài liệu kỹ thuật đáng tin cậy | Trình duyệt / Claude Chat | Tài liệu chính thức, RFC, specs | Nguồn trích dẫn, bản ghi note |
| **3** | Kiểm chứng kỹ thuật và duyệt research | Claude Chat / Editor | Nguồn kỹ thuật | `research.md` (Approved) |
| **4** | Viết, review và duyệt script tiếng Anh | Claude Chat / Editor | `research.md` | `script.md` (Approved, ~400–650 từ) |
| **5** | Lập storyboard sơ bộ (Preliminary Storyboard) | Editor | `script.md` | `storyboard.md` (Ước tính nháp) |
| **6** | Luyện đọc và thu voice-over theo từng scene | Audacity | `script.md` | `voice/*_raw.wav` |
| **7** | Xử lý âm thanh và đo thời lượng thực tế | Audacity | `voice/*_raw.wav` | `voice/*.wav` (48kHz, mono, -14 LUFS) |
| **8** | Ghi timecode audio và chuyển đổi sang frame | Bảng tính / Editor | `voice/*.wav` | Bảng cue timecode (giây $\to$ frame @ 30 FPS) |
| **9** | Chốt storyboard với timing thực tế | Editor | Bảng frame audio | `storyboard.md` (Audio-synced) |
| **10** | Dựng từng scene Remotion bằng component có sẵn | Remotion Studio / Claude Code | `src/components/`, `theme/` | Code scene của tập |
| **11** | Preview và đồng bộ animation với audio đã duyệt | Remotion Studio | Scene code + audio cues | Visual khớp hoàn hảo với lời nói |
| **12** | Ghép master composition và kiểm tra chuyển cảnh | Remotion Studio / Code | Các scene đã dựng | Composition hoàn chỉnh của tập |
| **13** | Thêm nhạc nền và SFX (chọn 1 workflow dứt điểm) | Remotion hoặc Kdenlive | Audio assets có license | Track âm thanh hoàn chỉnh |
| **14** | Tạo và hiệu đính phụ đề | Faster-Whisper / Subtitle Edit | Audio cuối + `script.md` | `NNN-topic.srt` |
| **15** | Render và kiểm tra toàn bộ file MP4 | Terminal / Remotion / VLC | Master composition / timeline | `out/NNN-topic-final.mp4` |
| **16** | Tạo thumbnail, tiêu đề, mô tả và chapters | Trình duyệt / Claude Chat | MP4 cuối + `script.md` | `metadata.md`, thumbnail 1280×720 |
| **17** | Kiểm tra chất lượng toàn diện (QA) | Editor / Media player | [VIDEO_QA_CHECKLIST.md](VIDEO_QA_CHECKLIST.md) | `qa.md` (Passed) |
| **18** | Đăng YouTube và theo dõi analytics | YouTube Studio | MP4, thumbnail, metadata, SRT | `analytics.md` |

## Cấu trúc một tập

```text
content/
├── templates/
└── 001-load-balancer/
    ├── research.md
    ├── script.md
    ├── storyboard.md
    ├── metadata.md
    ├── assets-license.md
    ├── qa.md
    ├── analytics.md
    ├── voice/
    └── assets/
```

- `content/`: hồ sơ nội dung, script, storyboard và tài nguyên âm thanh gốc.
- `src/components/`, `src/compositions/`: thư viện component dùng chung và composition của từng tập.
- `public/`: asset được Remotion đọc bằng `staticFile()` (ví dụ: `public/episodes/001-load-balancer/voice/`).
- `out/`: file video đã render; không đưa render nặng lên Git.

## Nguyên tắc cốt lõi

1. **Một repo Remotion duy nhất:** Không khởi tạo project mới cho từng video. Tái sử dụng components và theme tokens.
2. **Timing dựa trên voice thật:** Kịch bản quyết định nội dung, nhưng audio đã thu mới là thước đo chính xác để chốt frame cho animation. Không suy đoán frame cuối cùng chỉ từ số lượng từ.
3. **Phân định rõ local frame và global frame:** Scene con dùng sequence-local frame (bắt đầu từ 0); master composition quản lý global timeline.
4. **Một luồng hoàn thiện audio dứt điểm:** Chọn mix audio trực tiếp trong Remotion hoặc hậu kỳ bằng Kdenlive. Tuyệt đối không nhúng voice hai lần.
5. **Kiểm tra MP4 xuất ra thực tế:** Luôn xem từ giây đầu đến giây cuối của file video đã render trên cả desktop và điện thoại trước khi upload.

## Tài liệu liên quan

- [VIDEO_PRODUCTION_STEP_BY_STEP.md](VIDEO_PRODUCTION_STEP_BY_STEP.md): hướng dẫn thực hiện chi tiết 18 bước, có lệnh terminal và prompt mẫu.
- [STYLE_GUIDE.md](STYLE_GUIDE.md): hệ thống màu, font, bố cục và node diagram.
- [ANIMATION_GUIDE.md](ANIMATION_GUIDE.md): quy chuẩn animation theo frame, timing và spring presets.
- [ASSETS_AND_AUDIO.md](ASSETS_AND_AUDIO.md): quy chuẩn voice, nhạc, SFX, subtitle và giấy phép bản quyền.
- [VIDEO_QA_CHECKLIST.md](VIDEO_QA_CHECKLIST.md): checklist kiểm tra toàn diện trước khi publish.
- [GIT_AND_BACKUP.md](GIT_AND_BACKUP.md): quy chuẩn commit, branch và backup an toàn.
