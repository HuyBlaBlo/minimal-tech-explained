# YouTube Metadata — How Does a Load Balancer Work?

- **Episode ID:** 001-load-balancer
- **Final video:** `out/episode-001/episode-001.mp4` (render pending: Workflow step 15)
- **Subtitles:** `content/001-load-balancer/subtitles/episode-001.en.srt`
- **Thumbnail:** `content/001-load-balancer/thumbnail/thumbnail-1280x720.png` (created 2026-12-20; "LOAD BALANCER" text, one failed server; readable at 320x180)
- **Status:** Ready to publish after the owner's last full listen. Final MP4 re-rendered 2026-12-20 (-14.1 LUFS, true peak -4.0 dBTP, 252.633 s); chapter times match the voice starts measured in it.

## Title ideas

1. How Does a Load Balancer Work? Health Checks Explained
2. How Does a Load Balancer Work? (Beginner System Design)
3. What Is a Load Balancer? Round Robin, Health Checks and Limits
4. How Websites Survive Traffic Spikes: Load Balancers Explained
5. Load Balancer Explained: One Request, Step by Step

**Selected title (draft):** How Does a Load Balancer Work? Health Checks Explained

Why this one: it states the central question of the video, names the key mechanism (health checks), and makes no promise the video does not keep. Option 4 is weaker because "traffic spikes" is only the hook, not the main content.

## Description (English, ready for YouTube after review)

A load balancer spreads requests across several servers and keeps traffic away from broken ones. This video explains how it works, from the backend pool and round robin to health checks and the limits of the idea.

In this video:

- Why one server is a single point of failure
- What a load balancer and a backend pool are, and how round robin and least connections choose a server
- How active and passive health checks keep traffic away from failed servers
- Why the load balancer itself needs a backup

### Chapters

_Voice start of each scene, measured in the rendered MP4 (0.300, 27.500, 56.233, 135.500, 196.167, 230.067 s), rounded down to the second. Re-check once on the final MP4 after the last re-render._

```text
0:00 Launch-day crash
0:27 Why one server is not enough
0:56 What a load balancer does
2:15 Following one request
3:16 Limits and trade-offs
3:50 Key takeaways
```

### Sources and further reading

These links come from the approved research for this episode (`research.md` and the source lines in `script.md`). Open each one once before publishing.

- What is load balancing (Cloudflare): https://www.cloudflare.com/learning/performance/what-is-load-balancing/
- Load balancing algorithms (Cloudflare): https://www.cloudflare.com/learning/performance/types-of-load-balancing-algorithms/
- HTTP load balancing (NGINX): https://nginx.org/en/docs/http/load_balancing.html
- Health checks (HAProxy): https://www.haproxy.com/documentation/haproxy-configuration-tutorials/reliability/health-checks/
- How Elastic Load Balancing works (AWS): https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html
- Target group health checks (AWS): https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html
- High availability with keepalived (NGINX): https://docs.nginx.com/nginx/admin-guide/high-availability/ha-keepalived/

This video shows a simple proxy model. Product behaviour (health check thresholds, timeouts, headers) differs between load balancers, so check the documentation of the one you use.

### Attribution (only if required)

- No external attribution required (original diagrams and animation). _Confirm before publishing if any icon, font or sound from an outside source was added after this draft._

#systemdesign #loadbalancer #backend

## Keywords / tags

load balancer, how does a load balancer work, what is a load balancer, load balancing explained, health checks, active health check, passive health check, round robin, least connections, backend pool, single point of failure, high availability, system design for beginners, backend engineering, web server scaling

## Thumbnail direction

- **Main visual:** One load balancer node (solid green) in the middle, a client on the left and three servers on the right, with one server marked with a red ✕. It shows the idea "traffic goes around the broken one" in one glance.
- **Text (optional):** "LOAD BALANCER" (large) with "Explained" below, or only "LOAD BALANCER". At most 3 words so it stays readable on a phone.
- **Color direction:** Use the current channel look from `STYLE_GUIDE.md` (charcoal background, cyan-outline servers, green load balancer, white lines, red only for the failed server). This replaces the "mint/blue/violet" line of the template, which is older than the approved palette.
- **Asset / licensing notes:** Reuse the project's own components and fonts. Export from Remotion as a still (1280×720) so the thumbnail matches the video exactly. No stock images.

## Pinned comment (optional)

Which load balancing rule does your project use: round robin, least connections, or something else? And do you use active health checks, passive ones, or both?

## Upload checks

- [ ] Title and thumbnail accurately reflect the video.
- [ ] Chapters match the final MP4 (each chapter at least 10 seconds, first one at 0:00).
- [ ] Technical links and credits are correct (open every link once).
- [ ] Subtitles are uploaded (`episode-001.en.srt`) and checked in YouTube Studio.
- [ ] Visibility / audience settings (not made for kids) and copyright review are complete.
- [ ] YouTube's content disclosure questions are answered correctly for how the voice-over was produced.
