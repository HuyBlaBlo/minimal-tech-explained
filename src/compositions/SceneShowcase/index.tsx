import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import {
  BASE_COLORS,
  SEMANTIC_COLORS,
} from "../../theme";
import {
  IntroScene,
  ProblemScene,
  ExplanationScene,
  SummaryScene,
} from "../../scenes";
import {
  ClientNode,
  LoadBalancerNode,
  DatabaseNode,
  CacheNode,
  Connection,
  Packet,
  Badge,
} from "../../components";
import { Shake } from "../../components/effects";

export const SceneShowcase: React.FC = () => {

  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {/* =========================================================================
          SCENE 1 (Frames 0 - 150): IntroScene Template Demo
          Demonstrates: Topic Title, Subtitle, Category Tag & Hero Node Illustration
          ========================================================================= */}
      <Sequence durationInFrames={150}>
        <IntroScene
          category="DISTRIBUTED SYSTEMS & NETWORKING"
          categoryState="secondary"
          badgeLabel="EPISODE 001 • 4 MINS"
          title="Consistent Hashing"
          subtitle="How modern distributed caches distribute millions of requests without cascading cache thrashing"
          illustration={
            <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
              <LoadBalancerNode
                label="Consistent Ring"
                sublabel="2^32 Virtual Slots"
                state="active"
                pulse
                width={280}
              />
            </div>
          }
          footerNote="Scene 1/4 • IntroScene Template Preview"
        />
      </Sequence>

      {/* =========================================================================
          SCENE 2 (Frames 150 - 300): ProblemScene Template Demo
          Demonstrates: Section Tag, Problem Narrative, Impact Metrics & Visual Failure
          ========================================================================= */}
      <Sequence from={150} durationInFrames={150}>
        <ProblemScene
          sectionTag="THE SCALE BOTTLENECK"
          title="Why Naive Hashing Fails at Scale"
          subtitle="Using hash(key) % N causes catastrophic re-routing whenever a single cache node crashes"
          problemStatement="When node count N changes from 10 to 9, almost 90% of all keys map to different nodes instantly. Every backend request misses cache simultaneously, overwhelming the primary database."
          impactMetrics={[
            {
              label: "KEYS INVALIDATED",
              value: "89.2%",
              sublabel: "Cache thrashing triggered",
              state: "error",
            },
            {
              label: "DATABASE LOAD SPIKE",
              value: "10x",
              sublabel: "Instant read surge",
              state: "error",
            },
            {
              label: "P99 LATENCY",
              value: "2,400ms",
              sublabel: "Thread pool starvation",
              state: "warning",
            },
            {
              label: "SURVIVING NODES",
              value: "9 / 10",
              sublabel: "Cascade failure risk",
              state: "neutral",
            },
          ]}
          visualContent={
            <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
              <Shake startFrame={15} durationInFrames={30} amplitude={10}>
                <DatabaseNode
                  label="Primary DB Cluster"
                  sublabel="Pool Exhausted (503)"
                  state="error"
                  pulse
                  width={300}
                />
              </Shake>
              <div style={{ display: "flex", gap: 12 }}>
                <Badge label="CACHE THRASHING DETECTED" state="error" variant="solid" />
                <Badge label="CASCADE COLLAPSE" state="warning" variant="outline" />
              </div>
            </div>
          }
          footerNote="Scene 2/4 • ProblemScene Template Preview"
        />
      </Sequence>

      {/* =========================================================================
          SCENE 3 (Frames 300 - 450): ExplanationScene Template Demo
          Demonstrates: Step sequence, Step tag, Side engineering note & Interactive architecture
          ========================================================================= */}
      <Sequence from={300} durationInFrames={150}>
        <ExplanationScene
          stepNumber={2}
          totalSteps={4}
          stepTag="VIRTUAL NODE ROUTING"
          stepTagState="primary"
          title="Mapping Keys to the Nearest Ring Node"
          subtitle="Requests locate the nearest clockwise server on the 360° circular hash ring in O(log N)"
          sideNote="Adding virtual nodes balances skew from uneven hash distributions across servers."
          footerNote="Scene 3/4 • ExplanationScene Template Preview"
        >
          {/* Custom Interactive Stage Inside Explanation Template */}
          <div style={{ width: "100%", height: "100%", position: "relative" }}>
            {/* Horizontal Nodes */}
            <div style={{ position: "absolute", left: 100, top: 220 }}>
              <ClientNode label="Client Req" sublabel="key: user_9102" state="active" width={220} />
            </div>

            <div style={{ position: "absolute", left: 480, top: 220 }}>
              <LoadBalancerNode label="Hash Ring Router" sublabel="MurmurHash3" state="active" pulse width={240} />
            </div>

            <div style={{ position: "absolute", left: 900, top: 120 }}>
              <CacheNode label="Cache Node A" sublabel="Slot 104,210" state="success" width={220} />
            </div>

            <div style={{ position: "absolute", left: 900, top: 320 }}>
              <CacheNode label="Cache Node B" sublabel="Slot 298,400" state="default" width={220} />
            </div>

            <div style={{ position: "absolute", left: 1380, top: 220 }}>
              <DatabaseNode label="Postgres Replica" sublabel="Pool 100% Healthy" state="default" width={220} />
            </div>

            {/* SVG Connections */}
            <Connection
              from={{ x: 320, y: 272 }}
              to={{ x: 480, y: 272 }}
              label="GET /profile"
              labelOffset={{ y: -30 }}
              state="active"
              type="straight"
            />

            <Connection
              from={{ x: 720, y: 272 }}
              to={{ x: 900, y: 172 }}
              label="Clockwise Hop"
              labelOffset={{ y: -30 }}
              state="success"
              type="orthogonal"
            />

            <Connection
              from={{ x: 720, y: 272 }}
              to={{ x: 900, y: 372 }}
              state="default"
              dashed
              type="orthogonal"
            />

            <Connection
              from={{ x: 1120, y: 172 }}
              to={{ x: 1380, y: 272 }}
              label="Cache Hit"
              labelOffset={{ y: -30 }}
              state="default"
              dashed
              type="orthogonal"
            />

            {/* Packets */}
            <Packet
              from={{ x: 320, y: 272 }}
              to={{ x: 480, y: 272 }}
              startFrame={10}
              durationInFrames={20}
              color={SEMANTIC_COLORS.packet.default}
              size={16}
            />

            <Packet
              from={{ x: 720, y: 272 }}
              to={{ x: 900, y: 172 }}
              type="orthogonal"
              startFrame={30}
              durationInFrames={25}
              color={BASE_COLORS.success}
              size={16}
            />
          </div>
        </ExplanationScene>
      </Sequence>

      {/* =========================================================================
          SCENE 4 (Frames 450 - 600): SummaryScene Template Demo
          Demonstrates: Final Recap, Architecture Snapshot, 3 Takeaway Principle Cards
          ========================================================================= */}
      <Sequence from={450} durationInFrames={150}>
        <SummaryScene
          sectionTag="KEY TAKEAWAYS"
          title="Summary & Mental Model"
          subtitle="3 principles for designing consistent hashing and distributed routing at production scale"
          architecturePreview={
            <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
              <ClientNode label="Client" sublabel="O(1) Route" state="success" width={220} />
              <span style={{ color: BASE_COLORS.primary, fontSize: 24, fontWeight: 700 }}>➔</span>
              <LoadBalancerNode label="Consistent Hash Ring" sublabel="Virtual Nodes" state="active" width={260} />
              <span style={{ color: BASE_COLORS.primary, fontSize: 24, fontWeight: 700 }}>➔</span>
              <CacheNode label="Redis Cache Cluster" sublabel="Zero Thrashing" state="success" width={240} />
            </div>
          }
          takeaways={[
            {
              title: "1. Minimal Key Re-assignment",
              description: "When adding or removing a cache node, only K/N keys need to move. The remaining 90%+ stay valid.",
              tag: "O(K/N) KEYS MOVED",
              accentColor: BASE_COLORS.primary,
            },
            {
              title: "2. Virtual Nodes Prevent Hotspots",
              description: "Assigning hundreds of virtual replicas per physical machine balances data distribution uniformly.",
              tag: "NO SKEWED CLUSTERS",
              accentColor: BASE_COLORS.secondary,
            },
            {
              title: "3. O(log N) Lookup Efficiency",
              description: "Binary search across sorted virtual tokens routes requests in microseconds with zero centralized coordination.",
              tag: "SUB-MILLISECOND",
              accentColor: BASE_COLORS.accent,
            },
          ]}
          footerNote="Scene 4/4 • SummaryScene Template Preview • Total Preview Frames: 600"
        />
      </Sequence>
    </AbsoluteFill>
  );
};
