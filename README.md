# Minimal Tech Explainer

Project **React + TypeScript + Remotion** dùng chung để sản xuất chuỗi video YouTube **faceless bằng tiếng Anh** về System Design, Backend, Networking, Databases, Distributed Systems và Cloud Computing.

- **Định dạng video:** 1920 × 1080, 30 FPS, tỷ lệ 16:9, MP4 H.264.
- **Thời lượng mục tiêu:** 3–5 phút/video (xác định chính xác bằng voice-over thực tế).
- **Phong cách thị giác:** Dark minimalist, sơ đồ hệ thống kỹ thuật rõ ràng và chuyển động có chủ đích.
- **Nguyên tắc cốt lõi:** Duy nhất một project cho toàn bộ kênh; mỗi video có một thư mục nội dung riêng và tái sử dụng tối đa thư viện component sẵn có.

---

## 1. Cài đặt và khởi chạy

Yêu cầu môi trường: **Node.js** (tương thích `package.json`, khuyến nghị v20+ hoặc v22+), **npm** và **Git**.

Mở terminal tại thư mục gốc của project (nơi chứa `package.json`):

```bash
# 1. Cài đặt các gói phụ thuộc (dependencies)
npm ci

# 2. Khởi chạy Remotion Studio xem trước trực quan
npm run dev

# 3. Kiểm tra lỗi linter và kiểu dữ liệu TypeScript
npm run lint
```

Mở đường dẫn hiển thị trên terminal (mặc định: `http://localhost:3000`). Trong Remotion Studio, chọn composition cần xem (ví dụ: `ComponentShowcase` để duyệt kho component hoặc composition của tập video đang làm).

---

## 2. Cấu trúc project

```text
minimal-tech-explainer/
├── AGENTS.md                    # Quy tắc bắt buộc cho coding agents
├── CLAUDE.md                    # Hướng dẫn adapter dành riêng cho Claude Code CLI
├── docs/                        # Quy chuẩn thiết kế và tài liệu quy trình sản xuất
│   ├── CHANNEL_BRIEF.md         # Định hướng biên tập, khán giả và trụ cột nội dung
│   ├── STYLE_GUIDE.md           # Hệ thống token màu, font chữ, bố cục và node card
│   ├── ANIMATION_GUIDE.md       # Quy chuẩn chuyển động frame-based và timing
│   ├── WORKFLOW.md              # Tổng quan quy trình chuẩn 18 bước sản xuất
│   ├── VIDEO_PRODUCTION_STEP_BY_STEP.md # Hướng dẫn chi tiết thao tác 18 bước
│   ├── ASSETS_AND_AUDIO.md      # Quy chuẩn voice, nhạc, SFX, phụ đề và giấy phép
│   ├── VIDEO_QA_CHECKLIST.md    # Checklist kiểm tra chất lượng trước khi xuất bản
│   └── GIT_AND_BACKUP.md        # Hướng dẫn commit an toàn và sao lưu media
├── content/
│   ├── templates/               # Các file mẫu (research, script, storyboard, metadata...)
│   └── 001-load-balancer/       # Thư mục nội dung riêng của từng tập
│       ├── research.md
│       ├── script.md
│       ├── storyboard.md
│       ├── metadata.md
│       ├── assets-license.md
│       ├── qa.md
│       ├── analytics.md
│       ├── voice/               # File WAV gốc thu âm từ Audacity
│       └── assets/              # Tài nguyên thô riêng của tập
├── src/
│   ├── theme/                   # Tokens tập trung (colors, fonts, typography, layout, animations)
│   ├── components/              # Thư viện component tái sử dụng (diagrams, typography, ui, effects)
│   ├── compositions/            # Master compositions và scene của từng tập video
│   ├── Composition.tsx          # Composition sandbox mẫu
│   ├── Root.tsx                 # Đăng ký các Composition với Remotion
│   └── index.ts                 # Điểm đầu vào Remotion
├── public/                      # Asset đọc bằng staticFile() (voice, music, sounds)
└── out/                         # Thư mục chứa video đã render (bỏ qua khỏi Git)
```

---

## 3. Quy trình sản xuất một video mới (18 bước chuẩn hóa)

Xem toàn bộ chỉ dẫn thao tác, câu lệnh và prompt mẫu tại: [VIDEO_PRODUCTION_STEP_BY_STEP.md](docs/VIDEO_PRODUCTION_STEP_BY_STEP.md).

Tóm tắt các giai đoạn chính:
1. **Nội dung & Kịch bản:** Tạo thư mục tập `content/NNN-topic/` từ `content/templates/` $\to$ Nghiên cứu tài liệu chính thống $\to$ Fact-check và duyệt `research.md` $\to$ Viết, đọc thử và duyệt kịch bản tiếng Anh `script.md` (400–650 từ) $\to$ Lập `storyboard.md` sơ bộ.
2. **Âm thanh & Đo đạc thời lượng:** Thu voice từng scene bằng Audacity (48kHz, mono) $\to$ Xử lý tiếng ồn và chuẩn hóa âm lượng (-14 LUFS) $\to$ Đo thời lượng thực tế của từng file WAV và chuyển đổi sang frames (30 FPS) $\to$ Chốt thông số thời gian vào storyboard.
3. **Lập trình Remotion:** Dựng từng scene bằng component có sẵn trong `src/components/` $\to$ Preview và căn khớp animation với tiếng nói trong Remotion Studio $\to$ Ghép master composition trong `src/compositions/` và đăng ký vào `src/Root.tsx`.
4. **Hoàn thiện & Xuất bản:** Thêm nhạc nền và SFX (chọn 1 workflow dứt điểm: Remotion hoặc Kdenlive) $\to$ Sinh và hiệu đính phụ đề `NNN-topic.srt` $\to$ Render file video `out/NNN-topic-final.mp4` và xem trọn vẹn từ đầu đến cuối $\to$ Tạo thumbnail 1280x720 và metadata $\to$ Kiểm tra đạt toàn bộ tiêu chí trong [VIDEO_QA_CHECKLIST.md](docs/VIDEO_QA_CHECKLIST.md) $\to$ Đăng tải lên YouTube Studio.

---

## 4. Lệnh kết xuất video (Render CLI)

Liệt kê danh sách các composition đã đăng ký:

```bash
npx remotion compositions src/index.ts
```

Render bản demo linh kiện:

```bash
mkdir -p out
npx remotion render src/index.ts ComponentShowcase out/component-showcase.mp4
```

Khi xuất bản video chính thức của tập, sử dụng ID tương ứng đã đăng ký trong `src/Root.tsx`:

```bash
npx remotion render src/index.ts Episode001LoadBalancer out/001-load-balancer-final.mp4
```

> **Lưu ý:** Lệnh `npm run build` trong `package.json` thực thi `remotion bundle` (đóng gói mã nguồn để kiểm tra build), không phải lệnh render file MP4 thành phẩm.

---

## 5. Tài liệu tham khảo

- [CHANNEL_BRIEF.md](docs/CHANNEL_BRIEF.md): Định hướng nội dung, đối tượng người xem và tiêu chuẩn kịch bản.
- [STYLE_GUIDE.md](docs/STYLE_GUIDE.md): Quy chuẩn thiết kế thị giác, bảng màu và typography.
- [ANIMATION_GUIDE.md](docs/ANIMATION_GUIDE.md): Quy tắc chuyển động theo frame, sequence và timing.
- [WORKFLOW.md](docs/WORKFLOW.md): Bảng tổng quan 18 bước sản xuất video.
- [VIDEO_PRODUCTION_STEP_BY_STEP.md](docs/VIDEO_PRODUCTION_STEP_BY_STEP.md): Cẩm nang chi tiết từng bước sản xuất có kèm prompt.
- [ASSETS_AND_AUDIO.md](docs/ASSETS_AND_AUDIO.md): Hướng dẫn thu âm Audacity, Kdenlive, phụ đề và giấy phép.
- [VIDEO_QA_CHECKLIST.md](docs/VIDEO_QA_CHECKLIST.md): Checklist kiểm tra chất lượng toàn diện trước khi đăng.
- [GIT_AND_BACKUP.md](docs/GIT_AND_BACKUP.md): Hướng dẫn quản lý Git và sao lưu dữ liệu media.
- [AGENTS.md](AGENTS.md) & [CLAUDE.md](CLAUDE.md): Hướng dẫn dành riêng cho coding agents và Claude Code.
