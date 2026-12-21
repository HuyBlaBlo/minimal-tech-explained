# English Narration Script — How Does Caching Reduce Database Load?

- **Episode ID:** 002-caching
- **Target duration:** 6–8 minutes (owner's request for this draft; `CHANNEL_BRIEF.md` still says 3–5 minutes). Verify strictly using recorded narration.
- **Initial draft length:** approximately 620–720 words (see estimated count below)
- **Audience:** Beginner and junior software developers
- **Research file:** `content/002-caching/research.md` (approved 2026-12-21)
- **Status:** Approved (narration approved by the channel owner on 2026-12-21, 755 words). Not yet read aloud, recorded or timed. Live re-check of S1, S2, S4, S5 and S10 (research open item 2) is still recommended before the final storyboard.

## Video objective

**Question to answer:** How does a cache, used with the cache-aside pattern, reduce the number of reads that reach a database, and what does it cost?

**Three takeaways:**

1. A cache keeps copies of data that many requests need, so fewer reads reach the database. The database stays the source of truth.
2. In cache-aside, the application does the work: it checks the cache, and after a miss it reads the database and writes to the cache.
3. Cached data can be stale. TTL and invalidation help but do not remove the problem. A cache also adds memory limits and complexity.

## Scene 01 — Hook

**Narration:**

> Imagine our online shop has one very popular product page.
> Many visitors open it. Each visit sends the same request: GET slash products slash 42.
> And each time, the application asks the database the same question.
> Most of the time, the answer is the same.
> So why ask the database every time?
> Let's see how caching helps.

**Visual cue:** Many request packets labelled `GET /products/42` travel Browser → App → Database along one path. The Database shows a qualitative busy state. No numbers.

**Technical claim / source:**

- Scenario: a popular product page, the same query for each visit, the answer mostly the same. Scenario from `EP002_PROCESS.md` and the research Section 1. It is not a sourced fact.

## Scene 02 — Problem

**Narration:**

> For every read, the database does real work. It runs the query, finds the data, and sends it back.
> And a database has limits. Its resources are limited, and it accepts only a limited number of connections at the same time.
> When many reads arrive together, there is more work and more waiting.
> More application servers do not remove this limit. Many servers can still share one database.
> We want fewer repeated reads to reach it.

**Visual cue:** Database enlarged with qualitative meters (CPU, Memory, Connections) as in Episode 001 Scene 02, with no values. Then several App servers all pointing to the one Database.

**Technical claim / source:**

- A database accepts only a limited number of simultaneous connections (no number is stated). PostgreSQL `max_connections`: https://www.postgresql.org/docs/current/interactive/runtime-config-connection.html (S16). MySQL "Too many connections": https://dev.mysql.com/doc/refman/8.4/en/too-many-connections.html (S17). Found. Product-specific pages, used only for the general idea.
- "Limited resources, more work, more waiting": general background, reasoned. No vendor quote (research Section 1, "CPU, memory and disk"). No numbers.
- Repeated identical reads repeat the same work: reasoned (research Section 1).
- Many application servers sharing one database: scenario and architecture context, not sourced. Kept from the owner's brief for continuity with Episode 001.

## Scene 03 — Explanation

**Narration:**

> This is where a cache helps.
> A cache is a place that keeps a copy of data, so later requests can use that copy.
> It usually keeps that copy in memory, so a repeated read can skip the database query.
> It is usually temporary. The database keeps the complete data. It is the source of truth, the place where the real data lives.
> The cache does not replace the database.
> In this video, we mean an application cache. It is different from a browser cache or a CDN.
> The application talks to the cache directly. The cache is a separate system, used next to the database. Redis and Memcached are two common examples.
> When the application asks the cache for an item, and the item is there, that is a cache hit. The database is not used.
> When the item is not there, that is a cache miss. The data must come from the database.

**Visual cue:** Cache node appears beside or above App (triangle or L layout). Two separate branches leave App: one to Cache, one to Database. No arrow between Cache and Database. Labels `Hit` and `Miss` in distinct colours. Only the idea is shown here; Scene 04 animates the full flow.

**Technical claim / source:**

- A cache keeps a copy (a subset) of data, usually temporary. The database is usually complete and durable: https://aws.amazon.com/caching/ (S6); https://learn.microsoft.com/azure/architecture/best-practices/caching (S2). Found.
- The cache must not be the only authoritative store: S2. Found.
- Application (side) cache: a separate server or cluster used alongside the database. The application manages cache population and validity. Redis and Memcached are common examples: https://aws.amazon.com/caching/database-caching (S7). Found.
- Cache storage is usually in memory: S6; https://azure.microsoft.com/en-us/overview/what-is-caching/ (S3). Found. "A repeated read can skip the database query" is reasoned from the sources (research Section 5.1, Q2), not a verbatim claim. The script does not claim that memory is faster than disk, and gives no speed numbers.
- Hit and miss definitions: research Section 2 (S21 is secondary; S3 describes the behaviour; S1 describes the miss path). Found.
- Browser cache and CDN are different from an application cache (one-sentence remark only): https://rfc-editor.org/rfc/rfc9111.html (S18); https://cloudflare.com/learning/cdn (S20). Found, out of scope.

## Scene 04 — Request Flow

**Narration:**

> Let's follow the request for product 42. This pattern is called cache-aside. The application does the work.
> Step one. The application checks the cache for product 42.
> The cache has nothing. This is a cache miss.
> Step two. The application reads the product from the database.
> Step three. The application stores a copy in the cache. The database does not fill the cache by itself. The application writes to it.
> Step four. The application sends the response to the browser.
> The first request did extra work. Now the next request for product 42 arrives.
> The application checks the cache. This time, the product is there. This is a cache hit.
> The application sends the response. The database is not used at all.
> While the copy stays in the cache, repeated reads no longer reach the database.

**Visual cue:** Two runs on the same diagram. Run 1 (miss): Browser → App; App → Cache (nothing found); App → Database; Database → App (row); App → Cache (store, drawn differently from a read); App → Browser. Run 2 (hit): Browser → App; App → Cache (found); App → Browser. Database dimmed, no packet reaches it. Request lanes solid, response lanes dashed. No arrow from Database to Cache at any time.

**Technical claim / source:**

- Cache-aside: the application checks the cache. On a miss, the application (not the cache) reads the data store. The application adds the item to the cache and returns it: https://learn.microsoft.com/azure/architecture/patterns/cache-aside (S1). Found.
- Lazy loading described the same way (the application writes to the cache after reading the database): https://docs.aws.amazon.com/AmazonElastiCache/latest/mem-ug/Strategies.html (S4). Found.
- A miss costs extra work: three trips (cache read, database query, cache write): S4. Found, AWS wording.
- On a hit the database is not queried: S1, S4. Found.
- The hit lasts until the item expires or is evicted (research Section 3, Outcome). Found.
- Key name `product:42` and the TTL are illustrative only and are not spoken.

## Scene 05 — Trade-offs / Failure

**Narration:**

> But caching has a price.
> First, cached data can become stale. Stale data is a cached value that no longer matches the database. For example, the product description changes in the database, but the cache still holds the old copy.
> One tool is TTL, or time to live. It is how long an item may stay in the cache. Then the item expires. The next request is a miss, and the application loads a fresh copy.
> A short TTL means more database reads. A long TTL means data can stay stale for longer. TTL limits staleness, but it does not guarantee fresh data.
> Another tool is invalidation. That means deleting a cached item when its data changes. The application updates the database first. Then it deletes the cached copy. The next read loads the new value.
> This helps, but it does not remove stale data completely. If two requests overlap at the same time, an older value can still end up back in the cache.
> Second, cache memory is limited. When it is full, the cache must evict, or remove, some items. Those reads reach the database again.
> Third, a cache is one more system to run. If it fails, the database gets those reads again.
> A good fit is data that is read often and changes rarely, like a product name and description.
> A poor fit is data that must always be exact, like the final price at checkout. Queries that are different every time are also a poor fit, because the results are rarely reused.

**Visual cue:** Three beats, so a beginner is not overloaded.

- **05a Freshness:** Split view. Left: Database updated. Right: Cache still holds the old value with a `Stale` badge. Then a TTL timeline (if a value is shown, label it `example`). Then invalidation: App updates Database first, then deletes the cache entry. Then two overlapping requests, with an older value returning to the Cache.
- **05b Limits and failure:** A full Cache evicting items. Then a Cache that is down, with the Database receiving the reads again.
- **05c Good fit and poor fit:** A small comparison of the two.

**Technical claim / source:**

- Cache-aside does not guarantee consistency; cached data can differ from the database: https://learn.microsoft.com/azure/architecture/patterns/cache-aside (S1); https://docs.aws.amazon.com/AmazonElastiCache/latest/mem-ug/Strategies.html (S4). Found.
- A TTL that is too short causes repeated store reads. A TTL that is too long risks stale data: S1; https://learn.microsoft.com/azure/architecture/best-practices/caching (S2). Found.
- TTL limits staleness and does not guarantee freshness: S2; S4. Found.
- An expired key is treated as not found. The database is queried and the cache is refreshed: S4. Found.
- Invalidation on update: write to the data store first, then delete the cache entry. The order matters: S1. Found.
- The order does not remove staleness completely: concurrent requests and eventual consistency can refill the cache with an older value: S2 (research Section 4, update-order caveat). Found. Research Section 3, note E allows only this one intuitive sentence about overlapping requests, with no race-condition detail.
- Caches evict when full. Expiration is about age, eviction is about space: S2; https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies (S8). Found. "General, not product-specific" wording only. No default policy is stated.
- Evicted items become misses and are read from the database again: S2, S8, https://redis.io/docs/latest/develop/reference/eviction/ (S10). Found.
- A cache is one more system to run (research Section 7, misconceptions): S8. If the cache is unavailable, the application falls back to the database, which can then receive the extra traffic: S2; S8. Found. The script says "gets those reads again". It does not say the database will crash.
- Good fit: read often, change rarely, slow or distant to fetch; product reference data: S2. Found. Poor fit: authoritative checkout price: https://aws.amazon.com/jp/caching/best-practices/ (S5), Found (re-open to confirm exact wording). Unique per-request queries give negligible hit rates: S8. Found.

## Scene 06 — Summary

**Narration:**

> Let's finish with three takeaways.
> One. A cache keeps copies of data that many requests need, so fewer reads reach the database. The database stays the source of truth.
> Two. In cache-aside, the application does the work. After a miss, it reads the database and writes to the cache.
> Three. Cached data can be stale. TTL and invalidation help, but they do not remove the problem. A cache also adds memory limits and complexity.

**Visual cue:** Final diagram (Browser, App, Cache, Database), rebuilt. Three concise takeaway cards: "Repeated reads hit the cache", "The database stays the source of truth", "Cached data can be stale".

**Technical claim / source:** Summary of the claims above (S1, S2, S4, S6, S8). No new claims.

## Estimated word count

Counted from the narration blocks only (no headings, cues or sources).

| Scene           |   Words |
| --------------- | ------: |
| 01 Hook         |      57 |
| 02 Problem      |      76 |
| 03 Explanation  |     155 |
| 04 Request Flow |     136 |
| 05 Trade-offs   |     257 |
| 06 Summary      |      74 |
| **Total**       | **755** |

This is an estimate, not the final duration. Measure duration only from the recorded WAV files.

## Timing after voice recording

| Scene     | Audio file                 | Actual duration (s) | Frames @ 30 FPS | Notes |
| --------- | -------------------------- | ------------------: | --------------: | ----- |
| 01        | `voice/01_hook.wav`        |                     |                 |       |
| 02        | `voice/02_problem.wav`     |                     |                 |       |
| 03        | `voice/03_explanation.wav` |                     |                 |       |
| 04        | `voice/04_flow.wav`        |                     |                 |       |
| 05        | `voice/05_tradeoffs.wav`   |                     |                 |       |
| 06        | `voice/06_summary.wav`     |                     |                 |       |
| **Total** |                            |                     |                 |       |

## Pronunciation notes

| Technical term              | Pronunciation / stress / pause note                                   |
| --------------------------- | --------------------------------------------------------------------- |
| cache                       | /kæʃ/. Sounds like "cash". Not "ca-shay"                              |
| cache hit                   | "cash HIT". Stress "HIT"                                              |
| cache miss                  | "cash MISS". Stress "MISS"                                            |
| cache-aside                 | "cash a-SIDE". Stress "SIDE"                                          |
| database                    | /ˈdeɪtəbeɪs/. Stress "DAY"                                            |
| query                       | /ˈkwɪəri/. Stress "QUE"                                               |
| source of truth             | "source of TRUTH". Stress "TRUTH"                                     |
| GET slash products slash 42 | "get slash PRODucts slash FORty-two". Short pause before each "slash" |
| TTL                         | "T-T-L", then say "time to live"                                      |
| stale                       | /steɪl/. Long "ay" sound                                              |
| expire / expires            | /ɪkˈspaɪər/. Stress "SPIRE"                                           |
| invalidation                | /ɪnˌvælɪˈdeɪʃən/. Stress "DAY"                                        |
| evict                       | /ɪˈvɪkt/. Stress "VICT"                                               |
| connections                 | /kəˈnekʃənz/. Stress "NEC"                                            |
| Redis                       | "RED-iss". Stress "RED"                                               |
| Memcached                   | "MEM-cash-dee". Some say "mem-CASHT". Choose one and keep it          |
| CDN                         | "C-D-N"                                                               |
| complexity                  | /kəmˈpleksəti/. Stress "PLEX"                                         |

## Script approval

- [x] Technical facts match approved research.
- [x] English is natural, concise and beginner-friendly.
- [x] Request/response directions are correct.
- [x] The application, not the database, writes to the cache.
- [x] Script says that cached data can be stale.
- [x] No unnecessary claims, metrics or filler.
- [ ] Script has been read aloud and approved before final recording.
