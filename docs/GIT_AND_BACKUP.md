# Git và sao lưu (Backup) — Hướng dẫn thực hành

Tài liệu này hướng dẫn quản lý phiên bản mã nguồn bằng Git và quy trình sao lưu tài nguyên media dung lượng lớn khi sản xuất video cho kênh Minimal Tech Explainer.

---

## 1. Kiểm tra trạng thái trước khi làm việc

Trước khi thêm component mới hoặc chỉnh sửa scene cho một tập, mở terminal tại thư mục gốc của project và kiểm tra:

```bash
git status
git branch --show-current
git log -1 --oneline
```

- Đảm bảo working tree sạch sẽ (không có thay đổi dở dang từ phiên trước).
- Không để nhiều coding agent cùng can thiệp vào một file component hoặc một file markdown cùng lúc.

---

## 2. Quy tắc phân loại dữ liệu trên Git

Hệ thống Git chỉ dùng để lưu trữ mã nguồn và các tệp văn bản nhẹ. Tuyệt đối không đưa các tệp nhị phân hoặc dữ liệu sinh ra tự động lên Git repo:

### Những thứ CẦN lưu trên Git:
- Toàn bộ mã nguồn TypeScript, React, Remotion trong `src/` (`theme/`, `components/`, `compositions/`, `Root.tsx`).
- Toàn bộ tài liệu hướng dẫn trong `docs/`.
- Toàn bộ template trong `content/templates/`.
- Các file văn bản kịch bản, research, storyboard, metadata, checklist của từng tập trong `content/NNN-topic/*.md`.
- File phụ đề `content/NNN-topic/*.srt`.
- File cấu hình dự án (`package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.mjs`, `CLAUDE.md`, `AGENTS.md`).

### Những thứ KHÔNG ĐƯỢC đưa lên Git:
- Thư mục thư viện phụ thuộc: `node_modules/`.
- Thư mục chứa video đã render: `out/`.
- Các file âm thanh WAV/MP3 nặng trong `content/NNN-topic/voice/` hoặc `public/episodes/` (trừ khi có cấu hình Git LFS chuyên dụng).
- Các file hình ảnh raster dung lượng lớn, video clip thô.
- Các file biến môi trường chứa secret hoặc API key (`.env`, `.env.local`).

---

## 3. Quy trình Commit chuẩn

Chỉ commit khi đã kiểm tra linter và đối soát file thay đổi:

```bash
# 1. Kiểm tra lỗi cú pháp và type check
npm run lint

# 2. Xem các file đang thay đổi
git status

# 3. So sánh thay đổi chi tiết
git diff

# 4. Thêm đúng file cần commit (tránh dùng git add . bừa bãi)
git add src/compositions/Episode001LoadBalancer/ content/001-load-balancer/

# 5. Kiểm tra các file đã staged
git diff --cached --stat

# 6. Commit với thông điệp rõ ràng theo chuẩn Conventional Commits
git commit -m "feat(ep001): implement scene 01 hook and audio sync"

# 7. Push lên branch làm việc tương ứng
git push origin <branch-name>
```

> **Cảnh báo an toàn:** Tuyệt đối không dùng `git push --force`, `git reset --hard` trên các branch dùng chung khi chưa hiểu rõ hậu quả làm mất mã nguồn.

---

## 4. Quản lý nhánh (Branching strategy)

Để giữ nhánh `main` luôn ổn định và có thể chạy được bất kỳ lúc nào, khuyến nghị tạo nhánh riêng khi sản xuất một tập video mới:

```bash
# Tạo nhánh mới cho tập 001
git switch -c video/001-load-balancer

# Khi tập video đã hoàn thành và đăng tải thành công, merge về main
git switch main
git merge video/001-load-balancer
```

---

## 5. Quy trình sao lưu media ngoại tuyến (Offline & Cloud Backup)

GitHub không phải là nơi lưu trữ các tệp media lớn. Sau khi hoàn thành một video, toàn bộ tài nguyên gốc phải được đóng gói và sao lưu vào ổ cứng ngoài (External HDD/SSD) hoặc Google Drive / Cloud Storage chuyên dụng theo cấu trúc:

```text
Backup-Drive/MinimalTechExplainer/episodes/001-load-balancer/
├── final_video/
│   ├── 001-load-balancer-final.mp4
│   └── 001-load-balancer.srt
├── audio_masters/
│   ├── raw_recordings/
│   ├── processed_wavs/
│   └── audacity_project.aup3 (nếu có)
├── visual_assets/
│   ├── thumbnail_1280x720.png
│   ├── thumbnail_project.fig (hoặc svg)
│   └── source_diagrams/
└── documentation/
    ├── research.md
    ├── script.md
    ├── storyboard.md
    ├── metadata.md
    └── assets-license.md
```

Lưu giữ bản sao lưu đầy đủ giúp bạn dễ dàng chỉnh sửa lại video, làm phần tiếp theo hoặc tái sử dụng tài nguyên âm thanh/đồ họa cho các video trong tương lai mà không bao giờ bị mất dữ liệu gốc.
