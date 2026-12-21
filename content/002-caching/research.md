# Research — Caching

- **Episode ID:** 002-caching
- **Research date:** 2026-12-20
- **Audience:** Beginner software developers
- **Main question:** How does caching make a system faster, and what goes wrong when cached data is out of date?
- **Scope:** What a cache is; the cache-aside (lazy loading) pattern; cache hits and misses; time-to-live (TTL); one trade-off (stale data); brief note on eviction when memory is full.
- **Out of scope:** CDNs, HTTP cache headers in detail, Redis clustering, distributed cache consistency, specific product tuning.
- **Status:** Draft. Sources seen in search snippets only; open each link and confirm before the script is approved.

## 1. The problem

- **Real-world situation:** A product page reads the same product record from the database thousands of times per minute.
- **Why the naive approach struggles:** Every read goes to the database. The database becomes the bottleneck, and each request waits for the slower storage.
- **Why viewers should care:** Many systems read far more often than they write. Caching fits that pattern.

## 2. Key concepts

| Term | Plain-English explanation | Source |
|---|---|---|
| Cache | A fast, temporary copy of data kept closer to the app. | https://aws.amazon.com/caching/best-practices/ (to confirm) |
| Cache hit | The requested data is found in the cache. | To confirm in AWS caching best practices |
| Cache miss | The data is not in the cache, so the app reads from the source (database). | https://aws.amazon.com/caching/best-practices/ (to confirm) |
| Cache-aside (lazy loading) | The app checks the cache first. On a miss, it loads from the database and stores the result in the cache. | https://aws.amazon.com/caching/best-practices/ ; https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html (to confirm) |
| TTL (time-to-live) | How long a cached item is kept before it expires. | https://aws.amazon.com/caching/best-practices/ (section "Time-to-live") |
| Eviction | Removing items from the cache when its memory limit is reached. | https://redis.io/docs/latest/develop/reference/eviction/ |

## 3. How it works

1. **Input:** The app needs data for a request (for example, product 42).
2. **Step 1:** The app checks the cache for product 42.
3. **Step 2 (hit):** If found, the app returns the cached copy. The database is not touched.
4. **Step 3 (miss):** If not found, the app reads the database, stores the result in the cache with a TTL, and returns it.
5. **Response / outcome:** The next request for the same item is a hit, until the TTL expires or the item is evicted.

## 4. Example request flow

Fictional example only. Product names and timings are illustrative, not measured.

```text
First request (miss):
Client -> App -> Cache (miss) -> App -> Database -> App -> Cache (store) -> Client

Next requests (hit):
Client -> App -> Cache (hit) -> Client
```

## 5. Approaches, trade-offs and failures

| Case | What happens | Benefit / trade-off | Source |
|---|---|---|---|
| No cache | Every read goes to the database. | Simple, always current; slower under load. | To confirm |
| Cache-aside with TTL | Items expire after a set time, then reload on the next miss. | Faster reads; data may be stale up to the TTL. | https://aws.amazon.com/caching/best-practices/ (TTL section) |
| Write-through | The cache is updated when the database is updated. | Cache stays current; each write does two operations. | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html (to confirm) |
| Stale data (failure) | The database changes, but the cache still returns the old value until it expires or is updated. | Users see outdated information. Mitigate with a shorter TTL, invalidation on write, or accepting staleness for low-risk data. | https://aws.amazon.com/caching/best-practices/ (to confirm) |

## 6. Fact-check log

| Important claim | Verifiable source URL | General or implementation-specific? | Verified? |
|---|---|---|---|
| Cache-aside (lazy loading) is a common caching pattern. | https://aws.amazon.com/caching/best-practices/ | General | Pending (snippet seen) |
| Lazy caching loads data into the cache after a miss. | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html | General (ElastiCache docs) | Pending (snippet seen) |
| Time-to-live is used to automatically invalidate cache entries. | AWS Reactive Systems whitepaper, "Responsive" section (use canonical English URL) | General | Pending |
| Redis evicts keys when the cache exceeds its memory limit (maxmemory). | https://redis.io/docs/latest/develop/reference/eviction/ | Implementation-specific (Redis) | Pending (snippet seen) |
| Redis is commonly used as a cache to speed up reads from a slower database. | https://redis.io/docs/latest/develop/reference/eviction/ | Implementation-specific (Redis) | Pending (snippet seen) |

**Do not claim:** specific latency numbers, hit-rate percentages, or "X times faster". None were verified.

## 7. Key takeaways

1. A cache stores a copy of data, so reads can skip the slower database when the copy is present.
2. Cache-aside loads data on a miss; a TTL limits how long a copy can be stale.
3. Faster reads come with a trade-off: the cache may return outdated data.

## 8. References

- AWS Caching best practices — https://aws.amazon.com/caching/best-practices/ — accessed 2026-12-20
- AWS Builders' Library, "Caching challenges and strategies" — https://aws.amazon.com/builders-library/caching-challenges-and-strategies/ — accessed 2026-12-20 (to confirm canonical page)
- AWS ElastiCache, "Caching strategies for Memcached" — https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html — accessed 2026-12-20 (to confirm)
- Redis, "Key eviction" — https://redis.io/docs/latest/develop/reference/eviction/ — accessed 2026-12-20

**Approval criterion:** Every important technical claim has been checked against the linked source; no invented benchmarks or product-specific behavior presented as general.
