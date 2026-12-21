# MTE — SOP Master: Quy trình làm video Minimal Tech Explainer

Phiên bản: 20/12/2026 · Áp dụng: Claude Pro + Claude Code Desktop + Remotion
Nguồn: SOP 02/12/2026 (video 001 Load Balancer), được tổng quát hóa để dùng cho mọi tập.

---

## 0. Cách dùng file này

**Khi bắt đầu một tập mới, dán đoạn "Prompt khởi động" bên dưới vào một chat mới** (Claude Chat Project hoặc chat bất kỳ), kèm file này, rồi gửi chủ đề.

### Prompt khởi động (copy nguyên văn)

```
Tôi đang làm kênh YouTube "Minimal Tech Explainer" (video tiếng Anh, 3–5 phút, faceless, dành cho beginner/junior developer).
File đính kèm là SOP Master của tôi. Hãy đọc và tuân theo.

Nhiệm vụ của bạn: mỗi khi tôi gửi một chủ đề video mới, hãy TỰ CHỦ ĐỘNG viết lại một quy trình riêng cho tập đó
theo mục 3 (Đầu ra bắt buộc cho mỗi tập), gồm bộ prompt đã điền sẵn chủ đề, KHÔNG để placeholder trống.

Quy tắc:
- Giữ nguyên khung 9 giai đoạn và các nguyên tắc cốt lõi trong SOP Master.
- Chỉ điều chỉnh theo chủ đề: câu hỏi nghiên cứu, cấu trúc script, danh sách scene, template Remotion,
  rủi ro kỹ thuật, model/effort cho từng scene.
- Không bịa nguồn, số liệu, timestamp, benchmark.
- Giải thích cho tôi bằng tiếng Việt; prompt, script, storyboard, metadata bằng tiếng Anh.
- Nếu thiếu thông tin, chọn mặc định hợp lý và ghi rõ giả định, không hỏi nhiều.
```

---

## 1. Ba nguyên tắc cốt lõi (không đổi giữa các tập)

1. **Claude Chat làm nội dung; Claude Code Desktop làm việc trực tiếp với project.** Không bắt Claude Code đọc toàn bộ source chỉ để viết một đoạn tiếng Anh.
2. **Script → luyện ngắt nghỉ → storyboard nháp → thu WAV → đo timing → chốt storyboard → code animation.** Không khóa thời lượng animation trước khi có giọng đọc thật.
3. **Mỗi công việc có một đầu ra cụ thể và phải được duyệt trước khi chuyển bước.** Không giao một prompt để AI tự làm toàn bộ video.

Nguyên tắc phụ:
- Giọng đọc dẫn dắt animation, không phải ngược lại.
- Nội dung kỹ thuật đã duyệt không bị Claude Code tự đổi chỉ vì animation dễ dựng hơn.
- Luôn tách bản DRAFT và bản APPROVED.
- Không commit/push nếu chưa được yêu cầu.

---

## 2. Sơ đồ 9 giai đoạn

| # | Giai đoạn | Công cụ | Đầu ra chính |
|---|-----------|---------|--------------|
| 0 | Chuẩn bị một lần (Phase 4B.2, 4C, Master Composition) | Claude Code Desktop | Bộ scene và Master Composition dùng chung |
| 1 | Research | Claude Chat | `research.md` |
| 2 | Script | Claude Chat | `script.md` |
| 3 | Luyện đọc và ngắt nghỉ | Claude Chat | `narration_practice.md` |
| 4 | Storyboard nháp | Claude Chat | `storyboard.md` (DRAFT — Timing Pending) |
| 5 | Thu giọng | Audacity | WAV sạch và WAV gốc |
| 6 | Đo timing và narration cues | Claude Code / ffprobe | Bảng duration và cue |
| 7 | Chốt storyboard theo frame | Claude Code Desktop | `storyboard.md` (FINAL) |
| 8 | Dựng scene, ghép Master, audio, render | Claude Code + Remotion | MP4 cuối |
| 9 | Phụ đề, thumbnail, metadata, QA, upload, analytics | Chat + Canva + YouTube Studio | Gói xuất bản |

---

## 3. Đầu ra bắt buộc cho MỖI tập mới

Khi nhận chủ đề, Claude phải trả về đủ các phần sau (có thể đưa vào một file `EPxxx_PROCESS.md`):

1. **Thông tin tập:** mã tập, slug thư mục, câu hỏi trung tâm, nhánh Git đề xuất, tên Composition ID dự kiến.
2. **Giả định đã chọn** (nếu bro chưa nói rõ).
3. **Phân tích chủ đề:** khái niệm cần giải thích, thứ tự dạy, ví dụ xuyên suốt đề xuất, các hiểu lầm phổ biến.
4. **Research brief:** danh sách câu hỏi nghiên cứu và loại nguồn chính thống cần dùng. Không điền URL nếu chưa kiểm chứng.
5. **Cấu trúc script:** các section, mục tiêu từng section, thuật ngữ cần giải thích, từ khó phát âm dự kiến.
6. **Danh sách scene dự kiến:** ID, mục đích, template Remotion tái sử dụng, thành phần hình, độ phức tạp.
7. **Bảng model/effort theo scene**, nêu rõ scene nào cần High hoặc Opus và lý do.
8. **Rủi ro riêng của chủ đề:** hướng mũi tên, packet, trạng thái lỗi, thuật ngữ dễ nhầm, đoạn dễ sai kiến thức.
9. **Bộ prompt đã điền sẵn** cho từng bước (mục 6 dưới đây là khung).
10. **Gợi ý metadata:** hướng tiêu đề, thumbnail, chapter. Không bịa timestamp.
11. **Checklist tiến độ** của tập đó.

---

## 4. Bảng model và effort mặc định

Đây là preset đề xuất, không phải cam kết số token.

| Công việc | Model | Effort |
|-----------|-------|--------|
| Kiểm tra Git, file, folder, Markdown | Haiku 5.5 | Low |
| Nghiên cứu kỹ thuật, fact-check | Sonnet 5.5 | High |
| Viết narration script | Sonnet 5.5 | Medium |
| Luyện đọc, ngắt nghỉ, phát âm | Haiku 5.5 | Medium |
| Storyboard sơ bộ | Sonnet 5.5 | Medium |
| Đánh giá kiến trúc Remotion khó | Opus 5.5 | Medium |
| Code scene thông thường | Sonnet 5.5 | Medium |
| Code scene phức tạp (nhiều luồng, trạng thái lỗi) | Sonnet 5.5 | High |
| Debug khó, Master Composition | Opus 5.5 | Medium |
| Đo WAV, timing cơ bản | Haiku 5.5 | Low |
| Ghép và kiểm tra video | Sonnet 5.5 | Medium |
| Phụ đề, mô tả, metadata | Haiku 5.5 | Low |
| Review cuối quan trọng | Sonnet 5.5 | High |

Cấu hình dùng nhiều nhất: **Sonnet 5.5 — Medium**. Chỉ chuyển Opus khi có bài toán kiến trúc hoặc debug thật sự khó. Nếu model không hiện trên tài khoản, chọn phiên bản cùng họ đang có.

---

## 5. Thiết lập một lần

### 5.1 Claude Chat Project
Tên: `Minimal Tech Explained — Content Studio`.
Upload tài liệu nền: `CHANNEL_BRIEF.md`, `STYLE_GUIDE.md`, `WORKFLOW.md` và các template research, script, storyboard, metadata. Không upload source code hoặc WAV chỉ để viết kịch bản.

### 5.2 Các chat cho mỗi tập (tạo khi cần, đặt `00X` = mã tập)

| Tên chat | Model · Effort | Chức năng |
|----------|----------------|-----------|
| `00X.1 — Research & Fact Check` | Sonnet 5.5 · High | Nghiên cứu |
| `00X.2 — Script Writing` | Sonnet 5.5 · Medium | Viết lời thoại |
| `00X.3 — English Narration Coach` | Haiku 5.5 · Medium | Luyện đọc và nghỉ |
| `00X.4 — Storyboard Draft` | Sonnet 5.5 · Medium | Thiết kế hình |
| `00X.5 — YouTube Publishing` | Haiku 5.5 · Low | Metadata và thumbnail |

Các chat không tự chia sẻ lịch sử với nhau. Khi chuyển chat, đưa kết quả **đã duyệt** của bước trước sang.

### 5.3 Cấu trúc thư mục mỗi tập

```
content/
└── 00X-<slug>/
    ├── research.md
    ├── script.md
    ├── narration_practice.md
    ├── storyboard.md
    ├── metadata.md
    ├── assets-license.md
    ├── qa.md
    ├── analytics.md
    ├── voice/
    │   ├── raw/
    │   └── 01_hook.wav ...
    └── assets/
```

---

## 6. Khung prompt cho từng bước

Thay `{EP_ID}` (ví dụ `002-cdn`), `{TOPIC}` (ví dụ `What Is a CDN?`). Khi Claude viết quy trình cho tập mới, các giá trị này phải được điền sẵn.

### Bước 0 — Kiểm tra Git (terminal)
```
git status
git branch --show-current
git log -1 --oneline
```
`main` là code ổn định; nhánh phát triển component; nhánh tập `{EP_ID}`. Không để hai agent sửa cùng file trên hai nhánh mà không có kế hoạch hợp nhất.

### Bước 1 — Audit Phase 4 (chỉ khi chưa xong) · Sonnet 5.5 Medium · Claude Code
```
Inspect the existing Remotion project without editing files.
Check the current Git branch and working tree.
Verify the actual implementation status of Phase 4A, 4B.1, 4B.2 and 4C.
Read AGENTS.md, CLAUDE.md, package.json, relevant components, scenes, compositions and installed Remotion skills.
Separate: 1) completed and verified, 2) incomplete, 3) existing bugs, 4) missing validation, 5) recommended next task.
Do not modify, install, commit or push anything.
```

### Bước 1b — Master Composition (chỉ khi chưa có) · Opus 5.5 Medium thiết kế → Sonnet 5.5 Medium code
```
Design and implement a reusable Master Composition for the existing Remotion scene library.
First inspect the project and propose a minimal plan.
Requirements: typed scene config; configurable order and durations in frames; correct total duration;
scene-local animation cues; correct Sequence offsets; optional transitions with accurate overlap accounting;
a future interface for narration WAV and timing data; preserve existing compositions; one showcase with placeholder content.
Use 1920x1080 and 30 FPS.
Do not implement a real episode. Do not install new dependencies without approval.
After plan approval, implement, run lint and TypeScript checks, and preview scene boundaries.
Report files changed, exact composition ID and verification results. Do not commit or push.
```

### Bước 2 — Tạo workspace tập · Haiku 5.5 Low · Claude Code · session `EP{N}-00 — Episode Setup`
```
Prepare the production workspace for Episode {EP_ID}: {TOPIC}
Inspect the current Git branch, existing episode folders and content/templates/ first.
Create or reuse: research.md, script.md, narration_practice.md, storyboard.md, metadata.md,
assets-license.md, qa.md, analytics.md, voice/, voice/raw/, assets/.
Use existing templates where available.
Do not overwrite existing files. Do not create episode scenes yet.
Do not change the reusable component library.
Report created files and missing templates. Do not commit or push.
```

### Bước 3 — Research · Sonnet 5.5 High · Chat `00X.1`
```
Research "{TOPIC}" for a 3–5 minute English technical explainer video.
Audience: beginner software developers.

Research:
<danh sách 8–10 câu hỏi riêng của chủ đề — Claude phải điền>

Use authoritative, verifiable sources (official docs, RFCs, specs).
For important claims: provide a working source URL, distinguish general concepts from product-specific behavior,
and identify unsupported or uncertain statements.
Do not invent metrics or behavior.
Follow the research template and output structured Markdown notes.
Do not write the narration script yet.
```
Sau khi duyệt, lưu vào `content/{EP_ID}/research.md`. Tự mở kiểm chứng ít nhất các nguồn chính.

### Bước 4 — Script · Sonnet 5.5 Medium · Chat `00X.2`
```
Write a natural English voice-over script for Episode {EP_ID}: {TOPIC}
Use only my approved research notes as the factual source.
Audience: beginner and junior software developers. Target runtime: 3–5 minutes.

Structure: <các section riêng của chủ đề — Claude phải điền>

Requirements:
- Clear, conversational English; short sentences for a Vietnamese non-native narrator.
- Explain technical terms the first time they appear.
- Use one consistent example: <ví dụ xuyên suốt — Claude phải điền>.
- No unnecessary repetition. No unsupported statistics or claims. Preserve technical accuracy.

Group narration by section. Provide estimated word count and pronunciation terms separately.
Do not include pause symbols in the canonical script. Do not write code.
Do not assume word count guarantees the final duration.
```
**Điều kiện duyệt:** trả lời rõ câu hỏi trung tâm; đúng research; tiếng Anh tự nhiên; người mới theo kịp; bro đọc thành tiếng không phải tăng tốc. Lưu `script.md` là bản chính thức.

### Bước 5 — Luyện ngắt nghỉ · Haiku 5.5 Medium · Chat `00X.3`

| Ký hiệu | Nghĩa | Khoảng nghỉ tham khảo |
|---------|-------|-----------------------|
| `/` | Nghỉ giữa cụm từ | 0,2–0,4 giây |
| `//` | Nghỉ giữa câu hoặc ý | 0,5–0,8 giây |
| `///` | Chuyển nội dung lớn | 1–1,5 giây |

```
Act as my English voice-over narration coach.
I am a Vietnamese English learner recording a technical explainer video.
Use my APPROVED narration script.
1. Add natural pauses: / short phrase, // sentence or idea, /// major transition.
2. Avoid excessive or robotic pauses.
3. Preserve every approved sentence and technical fact.
4. Mark important words for vocal emphasis.
5. Explain pronunciation and word stress for difficult technical terms.
6. Suggest natural speaking rhythm.
7. Present the result scene by scene.
Do not rewrite the script without approval.
Do not treat pause durations as final audio timestamps.
I will record naturally and synchronize animation to the final WAV files.
```
Lưu riêng ở `narration_practice.md`. **Không trộn ký hiệu `/` vào `script.md`**, kẻo công cụ phụ đề đọc nhầm.

### Bước 6 — Storyboard nháp · Sonnet 5.5 Medium · Chat `00X.4`
```
Create a preliminary visual storyboard for the approved narration script of Episode {EP_ID}.
Use the established Minimal Tech Explainer visual style.
For each scene define: Scene ID and purpose; narration section; visual elements;
node and connection layout; on-screen text; animation reveal order;
reusable Remotion scene template; approximate duration; transition concept.
Use clear, technically correct system diagrams. Show request and response directions accurately.
Avoid decorative animations with no educational purpose.
This is a DRAFT. Do not lock final seconds or frames.
The final storyboard will be adjusted to the recorded voice-over, including natural pauses.
Do not write code yet.
```
Lưu `storyboard.md` với trạng thái `DRAFT — Timing Pending`.

### Bước 7 — Thu âm (Audacity, không dùng AI)
```
sudo pacman -S --needed audacity ffmpeg
```
WAV 48 kHz, mono; kiểm tra mic, nghe thử, tránh clipping. Thu theo scene/đoạn rồi ghép thành WAV sạch. Bản gốc để trong `voice/raw/`.

**Hoàn thành khi:** nghe lại toàn bộ, câu đọc chính xác, không mất chữ, không rè, giữ ngắt nghỉ tự nhiên.

### Bước 8 — Đo duration · Haiku 5.5 Low
```
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 content/{EP_ID}/voice/<file>.wav
```
Số frame tối thiểu = làm tròn lên (giây × 30). Ví dụ 38,27 s → 1149 frames.

```
Measure the actual duration of every approved final WAV in content/{EP_ID}/voice/.
Use ffprobe or an equivalent local tool. Exclude raw recordings and unused takes.
Return: filename; exact duration in seconds; minimum frame count at 30 FPS, rounded up;
total narration duration; missing audio files; unusual gaps or silent sections.
Do not modify audio. Do not change narration. Do not write Remotion code yet.
```
Không cộng thêm khoảng nghỉ luyện đọc nếu đã có sẵn trong WAV.

### Bước 9 — Narration cues
Đo tổng duration chưa đủ. Cần biết thuật ngữ/ý chính xuất hiện ở giây nào, bằng cách đánh dấu trong Audacity hoặc dùng công cụ alignment rồi nghe lại kiểm tra.

| Lời thoại | Thời điểm | Frame cục bộ (30 FPS) |
|-----------|-----------|-----------------------|
| (cụm từ chính) | mm:ss.s | giây × 30 |

**Cảnh báo:** frame trong `<Sequence>` là **frame cục bộ**. Scene bắt đầu ở global frame G, cue ở local frame L thì global = G + L. Nhầm hai loại này làm animation sai thời điểm. Bảng ví dụ chỉ là minh họa cho đến khi xác minh với WAV thật.

### Bước 10 — Chốt storyboard theo lời đọc · Sonnet 5.5 Medium · Claude Code
```
Finalize the storyboard for episode {EP_ID}.
Inputs: approved research.md, approved script.md, draft storyboard.md,
final WAV durations, verified narration cue timestamps, existing Remotion scene component APIs.
For every scene specify: Scene ID; narration WAV filename; exact audio duration; scene duration in frames;
narration cue timestamps; local animation start frames; nodes, connections and visual elements;
transition and visual-hold requirements.
Ensure: no speech is cut off; visual events align with spoken concepts;
scene-local and global frames are distinguished; no duplicate padding for pauses already in the WAV;
no unexplained gaps or overlaps.
Update storyboard.md only. Do not implement scenes yet. Do not alter approved narration.
Show the finalized timing plan for review.
```

### Bước 11 — Dựng từng scene · Sonnet 5.5 Medium (High nếu phức tạp) · session `EP{N} — Scene 01`, `02`, …
```
Implement ONLY Scene {NN} of episode {EP_ID}.
Read: the approved script section; the finalized storyboard and narration cue timestamps;
relevant reusable scene components; docs/STYLE_GUIDE.md; docs/ANIMATION_GUIDE.md; relevant Remotion skills.
Requirements:
1. Reuse existing components and theme tokens.
2. Match the approved layout and narration timing.
3. Use deterministic, frame-based Remotion animations.
4. Keep nodes and labels inside safe zones.
5. Keep packet centers aligned with actual SVG paths.
6. Preserve correct technical request/response directions.
7. Do not modify the approved script or WAV files.
8. Do not modify unrelated scenes.
Run lint and relevant TypeScript checks. Create or use a preview composition. Inspect key frames.
Report changed files and remaining issues.
Do not proceed to the next scene. Do not commit or push.
```
Xem trong Remotion Studio bằng `npm run dev`. Kiểm tra: lời thoại nhắc gì thì hình đó xuất hiện; packet đi đúng đường; không chữ bị cắt; khoảng nghỉ đủ cho người xem. Scene đạt mới làm scene tiếp theo.

### Bước 12 — Sửa lỗi theo timecode
```
Fix ONLY the following verified animation issue.
Scene: [SCENE ID]
Time or local frame: [VALUE]
Expected behavior: [WHAT SHOULD HAPPEN]
Observed behavior: [WHAT ACTUALLY HAPPENS]
Inspect the root cause before editing.
For packet-path issues, ensure the moving packet and rendered connection use the same geometry and coordinate system.
For timing issues, verify local versus global Sequence frames.
Preserve all approved narration cues and unrelated animations.
Run lint and verify frames before, during and after the affected event.
Report the root cause and files changed. Do not commit or push.
```
Không yêu cầu "sửa cho mượt hơn" chung chung. Nêu scene, frame, hiện tượng cụ thể.

### Bước 13 — Ghép Master Composition · Sonnet 5.5 Medium · session `EP{N} — Final Composition`
```
Assemble the approved scenes of episode {EP_ID} using the existing reusable Master Composition.
Read the finalized storyboard and approved audio timing data.
Requirements: correct scene order; respect each scene's configured duration; preserve scene-local cues;
handle transition overlaps correctly; no WAV cut off; no duplicate narration playback;
no unexpected black frames or gaps; register the actual episode composition in Root.tsx; 1920x1080 at 30 FPS.
Run lint and available TypeScript checks.
Verify the first frame, every scene boundary, all important timing cues and the final frame.
Report the registered composition ID, total frame count and changed files.
Do not alter approved narration. Do not commit or push.
```
Dùng API Remotion theo **phiên bản đang cài trong project**, không copy ví dụ từ phiên bản khác.

### Bước 14 — Voice-over, nhạc, SFX
Chọn **một** nơi đưa voice vào MP4 cuối (khuyên dùng Remotion), tránh phát một WAV hai lần.
```
Integrate the approved narration WAV files into the episode composition.
Use the finalized WAV recordings only. Keep source media separate from render-accessible copies.
Use the established Remotion media workflow. Respect all approved scene audio offsets.
Ensure voice-over plays exactly once. Prevent clipping at scene boundaries.
Do not change the script or narration timing.
Add only approved, properly licensed music or sound effects. Keep narration clearly audible.
Render a short validation segment with audio and video.
Report synchronization issues and files changed. Do not commit or push.
```
WAV dùng với `staticFile()` phải nằm trong `public/` theo quy ước project; bản gốc vẫn ở `content/{EP_ID}/voice/`.

### Bước 15 — Render MP4 (terminal, không cần AI)
```
npm run lint
npx remotion compositions src/index.ts
mkdir -p out
npx remotion render src/index.ts <CompositionID> out/{EP_ID}-final.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of json out/{EP_ID}-final.mp4
```
Dùng đúng Composition ID thực tế. **Bắt buộc xem và nghe toàn bộ MP4 cuối**; lint pass hay Studio chạy mượt chưa đủ.

### Bước 16 — Phụ đề · Haiku 5.5 Low
```
Proofread the generated English SRT subtitles against the approved narration script and final audio.
Correct spelling and punctuation. Preserve the narrator's actual spoken words.
Correct technical terms: <danh sách thuật ngữ của tập — Claude phải điền>.
Preserve valid SRT formatting. Flag suspicious timestamps for manual verification.
Do not invent timestamps. Do not rewrite narration into different sentences.
Return the corrected SRT and a short list of issues requiring listening verification.
```
Lưu `content/{EP_ID}/{EP_ID}.srt`. Nếu SRT tạo theo từng WAV, phải đổi timestamp sang timeline toàn video. Chọn phụ đề rời trên YouTube **hoặc** burn-in, không dùng cả hai.

### Bước 17 — Thumbnail và metadata · Haiku 5.5 Low · Chat `00X.5`
```
Prepare the YouTube publishing package for the completed video "{TOPIC}".
Use the approved final script and channel style.
Create: 1) five accurate English video titles; 2) one recommended title; 3) a concise description;
4) relevant keywords; 5) a pinned comment; 6) three minimalist thumbnail concepts; 7) suggested chapter headings.
Do not invent technical claims. Do not use misleading clickbait. Do not invent chapter timestamps.
I will provide and verify timestamps from the final MP4.
```
Thumbnail 1280×720 trong Canva: một ý nổi bật, chữ ngắn, đọc được trên điện thoại. Lưu bản chính thức vào `metadata.md`.

### Bước 18 — QA cuối (bro là người nghiệm thu)
- [ ] Kiến thức kỹ thuật đúng và có nguồn
- [ ] Giọng đọc rõ, ngắt nghỉ tự nhiên
- [ ] Hình khớp narration
- [ ] Không packet chạy lệch connection
- [ ] Chữ và node không bị cắt/chồng
- [ ] Không voice hoặc SFX phát trùng
- [ ] Phụ đề đúng lời nói và timestamp
- [ ] MP4 đạt 1920×1080, 30 FPS
- [ ] Thumbnail, metadata, chapters đã kiểm
- [ ] Tài nguyên có giấy phép phù hợp
- [ ] Đã xem và nghe toàn bộ MP4

Ghi lỗi và thời điểm vào `qa.md`. Upload ở chế độ riêng tư/không công khai để kiểm tra trước khi xuất bản.

### Bước 19 — Backup, Git, analytics
Giữ lại: script, research, storyboard, WAV gốc, WAV sạch, session Audacity, asset và bằng chứng license, thumbnail, SRT, MP4 cuối. Dùng Git cho code và Markdown; không mặc định commit WAV/MP4 nặng.
```
git status
git diff --stat
git diff --check
```
Sau khi đăng, theo dõi impressions, CTR, average view duration, audience retention. Ghi vào `analytics.md` và rút ra vài cải tiến cho tập kế tiếp.

---

## 7. Tiết kiệm token Claude Pro

| Tình huống | Cách làm |
|-----------|----------|
| Bắt đầu việc khác | Mở session mới hoặc `/clear` |
| Session dài chưa xong | Tạo handoff ngắn hoặc `/compact` |
| Muốn Claude hiểu project | Chỉ đúng file; dùng Graphify nếu thực sự cần tìm quan hệ |
| Sửa một lỗi | Cung cấp scene + frame + ảnh + expected/actual |
| Kiến trúc lớn | Opus lập kế hoạch, Sonnet triển khai |
| Log dài | Lọc kết quả trước khi đưa vào |
| Sửa code đã biết phạm vi | Sonnet Medium, không gọi Opus mặc định |
| Đo audio/render/lint | Dùng công cụ local, không nhờ AI tính lại |

Giữ `CLAUDE.md` ngắn. Trong Claude Code, đưa đường dẫn file vào prompt thay vì nhồi cả file vào context khi không cần.

---

## 8. Bài học rút ra từ tập 001 (áp dụng cho các tập sau)

- Đoạn narration không cần đọc liền một mạch; ngắt nghỉ là một phần của nhịp, vì vậy tách `narration_practice.md` khỏi `script.md`.
- Không khóa số frame trước khi có WAV thật.
- Lỗi packet lệch connection thường do packet và đường vẽ dùng hai hệ tọa độ khác nhau; luôn yêu cầu dùng chung một nguồn hình học.
- Phase 4 phải được audit trước khi dựng tập: không giả định một phase "đã xong" chỉ vì session bị ngắt.
- Hai bên (Chat và Code) không được tự ý sửa cùng file nội dung.
- Khi chuyển chat, đưa kết quả đã duyệt sang, không giả định các chat chia sẻ lịch sử.

---

## 9. Lịch sử tập

| Tập | Mã | Chủ đề | Trạng thái |
|-----|----|--------|-----------|
| 001 | `001-load-balancer` | How Does a Load Balancer Work? | Đang research/script |
| 002 | (chờ chủ đề) | | |
