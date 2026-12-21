# EP002 — Narration Practice Guide (002-caching)

**Trạng thái:** Tài liệu luyện đọc. Dựa trên narration đã duyệt trong `script.md` (755 từ, duyệt 2026-12-21).
**Quan trọng:** Không có câu nào bị đổi. Các ký hiệu `/`, `//`, `///` và **in đậm** chỉ nằm trong file này. Không chép chúng vào `script.md` (phụ đề và công cụ khác sẽ đọc nhầm).
**Thời lượng:** Các khoảng nghỉ chỉ là hướng dẫn luyện đọc. Không phải timestamp. Thời lượng thật chỉ lấy từ file WAV cuối.

---

## 1. Ký hiệu

| Ký hiệu | Ý nghĩa                                                      | Tham khảo (theo SOP) |
| ------- | ------------------------------------------------------------ | -------------------- |
| `/`     | nghỉ ngắn giữa cụm từ                                        | khoảng 0,2–0,4 s     |
| `//`    | nghỉ giữa câu hoặc giữa hai ý                                | khoảng 0,5–0,8 s     |
| `///`   | chuyển ý lớn, cho người xem thời gian nhìn hình              | khoảng 1–1,5 s       |
| **đậm** | từ cần nhấn: đọc rõ hơn, hơi dài hơn, giọng cao hơn một chút |                      |

## 2. Quy tắc chung

1. **Không dừng ở mọi dấu phẩy.** Nếu một câu ngắn đọc liền mạch tự nhiên thì bỏ qua `/`.
2. **Nhấn từ mang nghĩa**: danh từ, động từ chính, từ phủ định (**not**, **no longer**). Từ nhỏ (the, a, of, to, and) đọc nhẹ và nhanh.
3. **Cuối câu khẳng định, giọng đi xuống.** Trước `/` giọng giữ hoặc nâng nhẹ (ý chưa hết). Trước `//` và `///` giọng hạ xuống (ý đã xong).
4. **Đọc rõ âm cuối.** Đây là điểm dễ mất với người Việt: hit, miss, cache, stale, evict, expires, limits, database. Không cần mạnh, chỉ cần nghe được.
5. **"the"** đọc /ðə/ trước phụ âm (the database) và /ði/ trước nguyên âm (the application, the item, the answer, the old copy).
6. **Đọc theo nhóm ý, không đọc từng chữ.** Mỗi đoạn giữa hai dấu nghỉ là một hơi.
7. **Giọng nói như đang giải thích cho một bạn mới**, thân thiện, không đọc diễn thuyết.

---

## 3. Scene 01 — Hook

> Imagine our online shop / has one very **popular** product page. //
> **Many** visitors open it. // Each visit sends the **same** request: / GET / slash **products** / slash **42**. //
> And **each time**, / the application asks the database the **same** question. //
> Most of the time, / the answer is the **same**. //
> So **why** ask the database **every** time? ///
> Let's see how **caching** helps.

- **Nhịp:** vừa phải, tò mò, hơi nhẹ. Đây là câu mở đầu, không cần chậm.
- **Chữ "same" xuất hiện 3 lần** (same request, same question, the same). Nhấn cả ba lần. Đây là ý chính của hook.
- **URL:** đọc "get slash products slash forty-two". Nghỉ rất ngắn trước mỗi "slash". Nhấn **products** (PROD-ucts) và **forty-two**.
- **Câu hỏi "So why ask…?"** là câu hỏi mở (wh-question): giọng **đi xuống** ở cuối, nhấn **why** và **every**. Nghỉ `///` một nhịp rồi vào câu cuối, giọng ấm hơn như đang dẫn vào bài.

## 4. Scene 02 — Problem

> For **every** read, / the database does **real work**. // It runs the **query**, / finds the data, / and sends it **back**. //
> And a database has **limits**. // Its **resources** are limited, / and it accepts only a limited number of **connections** / at the same time. //
> When **many** reads arrive together, / there is **more work** / and **more waiting**. //
> More application servers do **not** remove this limit. // Many servers can still share **one** database. //
> We want **fewer** repeated reads / to reach it.

- **Nhịp:** nghiêm túc hơn Scene 01, chậm hơn một chút.
- **Ba động từ liệt kê** (runs the query, finds the data, sends it back): giọng giữ ở hai cụm đầu, hạ xuống ở cụm cuối.
- **"limited" /ˈlɪmɪtɪd/ có 3 âm tiết** (LIM-i-tid). Từ này lặp 2 lần, đừng đọc thành "lim-it".
- **"more work and more waiting"**: hai cụm song song, nhấn **more** rồi **work**/**waiting** đều nhau để nghe như một cặp.
- **"do not remove"**: nhấn **not**. Đây là ý sửa một hiểu lầm phổ biến.

## 5. Scene 03 — Explanation

> This is where a **cache** helps. //
> A cache is a place that keeps a **copy** of data, / so later requests can use that copy. //
> It usually keeps that copy in **memory**, / so a repeated read can **skip** the database query. //
> It is usually **temporary**. // The database keeps the **complete** data. // It is the **source of truth**, / the place where the **real data** lives. //
> The cache does **not** replace the database. ///
> In this video, / we mean an **application cache**. // It is different from a **browser cache** / or a **CDN**. //
> The application talks to the cache **directly**. // The cache is a **separate** system, / used **next to** the database. // Redis and Memcached are two common **examples**. ///
> When the application asks the cache for an item, / and the item is **there**, / that is a **cache hit**. // The database is **not** used. //
> When the item is **not** there, / that is a **cache miss**. // The data must come from the **database**.

- **Nhịp:** đây là scene định nghĩa. **Chậm hơn một chút** ở các câu định nghĩa (A cache is…, source of truth, cache hit, cache miss).
- **`///` đặt ở 2 chỗ:** sau "does not replace the database" (chuyển sang phạm vi video) và sau "common examples" (chuyển sang hit/miss).
- **"cache hit" / "cache miss":** nhấn **hit** và **miss**, đọc "cache" nhẹ hơn. Hai cụm này đối lập nhau nên người nghe cần nghe rõ sự khác biệt. Giữ **cùng một cách đọc** ở mọi chỗ trong video.
- **"source of truth, the place where the real data lives"**: nghỉ `/` ngắn giữa hai cụm. Nhấn **truth** và **real data**.
- **Redis and Memcached**: đọc như danh sách ví dụ, giọng nhẹ, không nhấn. Hai tên này chỉ là ví dụ.

## 6. Scene 04 — Request Flow (chú ý đặc biệt)

> Let's **follow** the request / for product **42**. // This pattern is called **cache-aside**. // The **application** does the work. ///
>
> **Step one.** / The application **checks** the cache / for product **42**. //
> The cache has **nothing**. // This is a **cache miss**. ///
>
> **Step two.** / The application **reads** the product / from the **database**. ///
>
> **Step three.** / The application **stores** a copy / in the **cache**. // The database does **not** fill the cache by itself. // The **application** writes to it. ///
>
> **Step four.** / The application sends the **response** / to the **browser**. ///
>
> The first request did **extra work**. // Now the **next** request / for product 42 arrives. ///
>
> The application **checks** the cache. // This time, / the product is **there**. // This is a **cache hit**. ///
>
> The application sends the **response**. // The database is **not used at all**. ///
>
> While the copy **stays** in the cache, / repeated reads **no longer** reach the database.

**Nguyên tắc cho scene này**

- Mỗi bước kết thúc bằng `///`. Đây là **khoảng nghỉ ý rõ ràng** để animation có thời gian hiện bước đó. Ở Scene 04, hãy nghỉ gần mức **cao** của `///` (khoảng 1,5 s) và đừng vội.
- Trong một bước, các ý nhỏ cách nhau bằng `//`, không dùng `///`. Như vậy nhịp bước-nghỉ-bước vẫn rõ mà không bị rời rạc.
- **"Step one/two/three/four"**: nhấn số. Nghỉ `/` ngắn rồi vào câu. Giữ cùng một nhịp cho cả bốn lần để người xem nhận ra mô hình lặp.
- **Hai câu quan trọng nhất của cả video** (đây là lỗi dễ hiểu sai nhất): "The database does **not** fill the cache by itself. // The **application** writes to it." Nhấn **not**, rồi nghỉ `//`, rồi nhấn **application**. Đọc chậm và chắc.
- **Cặp miss/hit** cần đọc đối xứng: "This is a **cache miss**" (bước 1) và "This is a **cache hit**" (lượt 2) cùng nhịp, cùng giọng, chỉ khác từ nhấn.
- **"The database is not used at all"**: giọng chắc và hạ xuống. Đây là điểm kết của lượt hit.
- **Câu cuối** ("While the copy stays…"): nhẹ hơn, như tóm lại. Không cần `///` ở cuối vì file WAV kết thúc ở đây.

**Animation cần thời gian để hiện (theo visual cue nháp trong script.md, sẽ chỉnh theo WAV thật)**

| Đoạn                   | Animation cần hiện                                                     | Nghỉ cuối         |
| ---------------------- | ---------------------------------------------------------------------- | ----------------- |
| Giới thiệu cache-aside | sơ đồ Browser, App, Cache, Database; nhãn cache-aside                  | `///`             |
| Step one + miss        | App → Cache (hỏi), cache không có, nhãn MISS                           | `///`             |
| Step two               | App → Database, Database → App (trả dữ liệu)                           | `///`             |
| Step three             | App → Cache (ghi, nét khác với đọc); không có mũi tên Database → Cache | `///`             |
| Step four              | App → Browser                                                          | `///`             |
| Lượt hai bắt đầu       | chuyển sang lượt chạy 2                                                | `///`             |
| Cache hit              | App → Cache (có), nhãn HIT                                             | `//`              |
| Phản hồi               | App → Browser, Database mờ, không có packet                            | `//` rồi câu cuối |

**Gợi ý thu âm Scene 04:** thu từng bước thành các take nhỏ (theo SOP), mỗi take chừa khoảng 0,5 s im lặng đầu và cuối. Khi ghép trong Audacity, bạn chỉnh được khoảng nghỉ giữa các bước mà không phải thu lại. Sau khi ghép, WAV là bản cuối. Đừng cộng thêm khoảng nghỉ ở bước đo timing nếu đã có sẵn trong WAV.

## 7. Scene 05 — Trade-offs

Scene dài nhất (257 từ). **Nên thu thành 3 phần** (05a, 05b, 05c) rồi ghép. Mỗi phần có thể có hai ba ý nhỏ, tách bằng `///`.

> But caching has a **price**. ///
>
> _05a — Freshness_
> **First**, / cached data can become **stale**. // **Stale** data is a cached value / that **no longer** matches the database. // For example, / the product **description** changes in the database, / but the cache still holds the **old** copy. //
> One tool is **TTL**, / or **time to live**. // It is **how long** an item may stay in the cache. // Then the item **expires**. // The next request is a **miss**, / and the application loads a **fresh** copy. //
> A **short** TTL means **more** database reads. // A **long** TTL means data can stay stale for **longer**. // TTL **limits** staleness, / but it does **not guarantee** fresh data. ///
> Another tool is **invalidation**. // That means **deleting** a cached item / when its data changes. // The application updates the **database first**. // Then it **deletes** the cached copy. // The next read loads the **new** value. //
> This helps, / but it does **not** remove stale data **completely**. // If two requests **overlap** / at the same time, / an **older** value can still end up back in the cache. ///
>
> _05b — Limits and failure_
> **Second**, / cache memory is **limited**. // When it is full, / the cache must **evict**, / or **remove**, / some items. // Those reads reach the database **again**. //
> **Third**, / a cache is one more **system** to run. // If it **fails**, / the database gets those reads **again**. ///
>
> _05c — Good fit and poor fit_
> A **good fit** is data that is read **often** / and changes **rarely**, / like a product name and description. //
> A **poor fit** is data that must **always** be exact, / like the final price at checkout. // Queries that are **different** every time are also a poor fit, / because the results are **rarely reused**.

- **Nhịp:** đọc đều, rõ, không vội. Đây là scene dễ "chạy" nhất. Cố giữ cùng tốc độ với Scene 03.
- **Các từ báo hiệu** (**First**, **Second**, **Third**, **One tool**, **Another tool**): nhấn nhẹ, rồi nghỉ `/`. Chúng giúp người nghe theo dõi cấu trúc.
- **"A short TTL… A long TTL…"**: hai câu đối xứng. Nhấn **short**/**more** và **long**/**longer** để thấy đối lập.
- **"TTL limits staleness, but it does not guarantee fresh data"**: nhấn **limits** rồi **not guarantee**. Đây là điểm dễ bị hiểu sai.
- **"updates the database first. Then it deletes the cached copy."**: thứ tự quan trọng, nhấn **first** và **deletes**, nghỉ `//` giữa hai câu.
- **"overlap at the same time"**: đọc chậm. Câu này khó nhất của scene (nhiều âm cuối). Nếu vấp, thu lại riêng câu đó.
- **"evict, or remove, some items"**: hai dấu phẩy trong câu gốc là chỗ nghỉ `/` rất ngắn, đọc như giải thích chen ngang. Giọng nhẹ hơn ở "or remove".
- **"Those reads reach the database again" / "gets those reads again"**: nhấn **again** cả hai lần vì cùng là hậu quả.
- **05c:** "good fit" và "poor fit" là cặp đối lập, nhấn **good** và **poor**. Câu cuối khá dài: chia ở `/` và đừng tăng tốc ở "rarely reused" (âm cuối /d/ khó).

## 8. Scene 06 — Summary

> Let's finish with three **takeaways**. //
>
> **One.** / A cache keeps **copies** of data that many requests need, / so **fewer** reads reach the database. // The database stays the **source of truth**. ///
>
> **Two.** / In **cache-aside**, / the **application** does the work. // After a miss, / it **reads** the database / and **writes** to the cache. ///
>
> **Three.** / Cached data can be **stale**. // TTL and invalidation help, / but they do **not** remove the problem. // A cache also adds **memory limits** / and **complexity**.

- **Nhịp:** chậm lại một chút, giọng chắc và ấm, như chốt bài.
- Mỗi ý (One, Two, Three) tương ứng một thẻ trên màn hình, nên nghỉ `///` giữa ba ý.
- Các cụm lặp lại nội dung đã nói. Đọc **cùng cách nhấn** như ở Scene 03, 04, 05 để người nghe nhận ra.
- Câu cuối ("memory limits and complexity"): hạ giọng rõ, kết thúc tự nhiên. Chừa khoảng 1 s im lặng cuối file.

---

## 9. Bảng phát âm và trọng âm

IPA và cách đọc dưới đây từ kiến thức chung. Hãy đối chiếu với từ điển (ví dụ Cambridge hoặc Oxford) và chọn **một** cách đọc rồi giữ nhất quán cả video.

### 9.1 Các từ bạn yêu cầu

| Từ              | IPA               | Cách nói                                                   | Lưu ý cho người học Việt                                                                                                 | Trong narration?    |
| --------------- | ----------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------- |
| cache           | /kæʃ/             | **CASH**                                                   | Giống "cash". Không đọc "ca-shê". Âm cuối "sh" (môi chu nhẹ, không phải "x" hay "ch")                                    | Có                  |
| cache hit       | /kæʃ hɪt/         | cash **HIT**                                               | "hit" ngắn, nguyên âm /ɪ/ không kéo dài. Âm cuối /t/ nhẹ nhưng có                                                        | Có                  |
| cache miss      | /kæʃ mɪs/         | cash **MISS**                                              | Âm cuối /s/ phải có (nghe như "mis" + hơi gió). Không nuốt                                                               | Có                  |
| TTL             | /ˌtiː tiː ˈɛl/    | T-T-**L** (nhấn chữ cuối) rồi "time to live" /taɪm tə lɪv/ | Chữ "live" ở đây là **động từ**: vần với "give", **không** vần với "five"                                                | Có                  |
| Redis           | /ˈrɛdɪs/          | **RED**-iss                                                | "Red" như màu đỏ, rồi "iss". Không đọc "ri-đít"                                                                          | Có (1 lần)          |
| Memcached       | /ˈmɛmkæʃdiː/      | **MEM**-cash-dee                                           | Có người đọc "mem-**CASHT**". Chọn một và giữ nguyên. Chỉ xuất hiện 1 lần                                                | Có (1 lần)          |
| stale           | /steɪl/           | **STAY**-l (một âm tiết)                                   | Nguyên âm /eɪ/ kéo dài, rồi **phải có âm /l/ cuối** (đặt đầu lưỡi lên nướu). Đừng dừng ở "stay"                          | Có                  |
| invalidation    | /ɪnˌvælɪˈdeɪʃən/  | in-VAL-i-**DAY**-shun                                      | 5 âm tiết. Nhấn chính ở **DAY**, nhấn phụ ở VAL. "-tion" là /ʃən/ "shun"                                                 | Có                  |
| eviction        | /ɪˈvɪkʃən/        | e-**VIC**-shun                                             | **Không có trong narration** (script dùng động từ "evict"). Vẫn nên luyện                                                | Không               |
| evict           | /ɪˈvɪkt/          | e-**VICT**                                                 | Cụm cuối /kt/: bật /k/ rồi /t/ rất nhẹ, không thêm nguyên âm                                                             | Có                  |
| latency         | /ˈleɪtənsi/       | **LAY**-ten-see                                            | **Không có trong narration.** Luyện thêm (nếu dùng trong metadata hoặc tập sau)                                          | Không               |
| query           | /ˈkwɪəri/         | **QUEER**-ee (hai âm tiết)                                 | Bắt đầu bằng "kw", không phải "ke". Số nhiều "queries" /ˈkwɪəriz/                                                        | Có (query, Queries) |
| expire          | /ɪkˈspaɪər/       | ik-**SPY**-er                                              | "ex-" yếu, đọc /ɪk/. Narration dùng **expires** /ɪkˈspaɪərz/ (thêm /z/ cuối)                                             | Có (expires)        |
| source of truth | /sɔːrs əv ˈtruːθ/ | source-of-**TRUTH**                                        | "of" yếu /əv/, nối "source-uv". **"truth" kết thúc bằng /θ/**: đặt đầu lưỡi giữa hai hàm răng, thổi nhẹ. Đừng đọc "trút" | Có                  |

### 9.2 Từ khác dễ vấp trong script

| Từ                          | IPA            | Cách nói                                     | Lưu ý                                                     |
| --------------------------- | -------------- | -------------------------------------------- | --------------------------------------------------------- |
| application                 | /ˌæplɪˈkeɪʃən/ | ap-li-**KAY**-shun                           | Xuất hiện **rất nhiều lần**. Luyện kỹ nhất. 4 âm tiết     |
| cache-aside                 | /kæʃ əˈsaɪd/   | cash a-**SIDE**                              | Nối "cash" với "a" thành "cash-uh-SIDE"                   |
| database                    | /ˈdeɪtəbeɪs/   | **DAY**-ta-base                              | Âm cuối /s/. (Một số người đọc DAT-a-base, chọn một cách) |
| limited                     | /ˈlɪmɪtɪd/     | **LIM**-i-tid                                | Có âm /ɪd/ cuối (thêm một âm tiết)                        |
| connections                 | /kəˈnɛkʃənz/   | con-**NEC**-shunz                            | Âm cuối /z/                                               |
| complexity                  | /kəmˈplɛksɪti/ | com-**PLEX**-i-tee                           | "plex" có cụm /ks/                                        |
| guarantee                   | /ˌɡærənˈtiː/   | gar-an-**TEE**                               | Nhấn âm cuối                                              |
| temporary                   | /ˈtɛmpəˌrɛri/  | **TEM**-puh-rer-ee                           | Cách đọc Mỹ. 4 âm tiết                                    |
| description                 | /dɪˈskrɪpʃən/  | de-**SCRIP**-shun                            |                                                           |
| overlap                     | /ˌoʊvərˈlæp/   | oh-ver-**LAP**                               | Ở đây là động từ                                          |
| memory                      | /ˈmɛməri/      | **MEM**-uh-ree                               |                                                           |
| checkout                    | /ˈtʃɛkaʊt/     | **CHECK**-out                                | Danh từ, nhấn âm đầu                                      |
| GET slash products slash 42 |                | get slash **PROD**-ucts slash **FOR**-ty-two | Nghỉ rất ngắn trước mỗi "slash". "42" đọc là "forty-two"  |

---

## 10. Cách luyện (gợi ý)

1. **Lần 1:** đọc thầm cả scene, tìm từ chưa chắc cách đọc.
2. **Lần 2:** đọc to **không có ký hiệu**, chỉ nhấn từ in đậm. Đừng chú ý khoảng nghỉ.
3. **Lần 3:** đọc có `/` `//` `///`, nhưng coi chúng là gợi ý. Nghỉ nào cảm thấy máy móc thì bỏ.
4. **Thu thử** một đoạn ngắn, nghe lại, và kiểm tra: âm cuối có nghe được không, có chỗ nào nghỉ thừa không.
5. Thu bản chính. Nếu vấp, thu lại riêng câu đó rồi ghép.

## 11. Ghi chú để bạn quyết định

- **"latency" và "eviction"** không xuất hiện trong narration đã duyệt. Mình vẫn giải thích như bạn yêu cầu. Không thêm vào script.
- Mục cuối trong checklist của `script.md` ("Script has been read aloud and approved before final recording") **vẫn chưa tick**. Khi bạn đọc to, nếu câu nào quá khó, hãy báo mình. Mình sẽ đề xuất phương án và chờ bạn duyệt trước khi đổi bất cứ chữ nào.
- Các câu dễ vấp nhất (đọc chậm, thu riêng nếu cần): Scene 02 "Its resources are limited…", Scene 05 "If two requests overlap…", Scene 05 "because the results are rarely reused".
