# Channel Brief — Minimal Tech Explainer

## Channel identity

- **Format:** Faceless English-language educational videos using original diagrams and motion graphics.
- **Topics:** System Design, Backend Engineering, Networking, Databases, Distributed Systems and Cloud Computing.
- **Audience:** Software engineering students, beginner/junior developers and curious developers learning how production systems work.
- **Target length:** 3–5 minutes per video; confirm the actual duration against recorded narration (typically 400–650 spoken words).
- **Output:** 1920 × 1080, 16:9, 30 FPS.
- **Tone:** Clear, calm, practical and accurate. No filler, clickbait, exaggerated claims or unnecessary buzzwords.

## Content pillars

| Pillar | Focus Areas & Topic Examples |
|---|---|
| **System Design** | Load balancing, caching strategies, rate limiting, high availability, message queues |
| **Backend Engineering** | API gateways, asynchronous job workers, service-to-service communication, RPC |
| **Networking** | DNS resolution, HTTP/1.1 vs HTTP/2 vs HTTP/3, TCP handshakes, TLS termination, WebSockets |
| **Databases** | B-Tree indexing, write-ahead logging, replication lag, ACID transactions, isolation levels |
| **Distributed Systems** | CAP theorem in practice, consensus basics, failure detection, partitioning, idempotency |
| **Cloud Computing** | Containerization fundamentals, reverse proxies, ingress controllers, basic observability |

## Narrative structure

Each video answers **one central technical question** and leaves viewers with **two or three key actionable takeaways**.

1. **Hook (0:00–0:30):** Show an interesting problem, outage scenario, or practical engineering challenge.
2. **Problem (0:30–1:00):** Explain why the simplest/naive approach fails under load or scale.
3. **Core Mechanism (1:00–2:30):** Introduce the architectural solution step by step using clear system diagrams.
4. **Step-by-Step Flow (2:30–3:30):** Trace a complete request through the system, including the return response path.
5. **Trade-offs / Failure (3:30–4:30):** Explain one crucial limitation, edge case, failure mode, or trade-off (e.g. latency vs consistency).
6. **Summary & Takeaways (4:30–5:00):** Recap the main mechanism and state 2–3 actionable lessons.

## Editorial and visual standards

- **Technical accuracy is non-negotiable:** Every architecture claim must be backed by official documentation or RFCs. Never fabricate benchmark numbers.
- **Sync visuals strictly with speech:** The diagram elements (nodes, arrows, packets) appear only as the narration mentions them.
- **Restrained motion:** Animations exist solely to explain data flow or state changes, never for purely decorative distraction.
- **Safe margins and contrast:** Ensure all text remains legible when downscaled to mobile screens.
