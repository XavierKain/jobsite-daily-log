import React from "react";
import {
  AbsoluteFill,
  Composition,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from "remotion";

// ─── Colors ──────────────────────────────────────────────────
const ORANGE = "#f97316";
const SLATE_900 = "#0f172a";
const SLATE_700 = "#334155";
const SLATE_400 = "#94a3b8";
const WHITE = "#ffffff";
const RED = "#ef4444";

// ─── Scene 1: Pain (0-8s = frames 0-240) ────────────────────
const PainScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const titleY = interpolate(frame, [0, 20], [30, 0], { extrapolateRight: "clamp" });

  const paperScale = spring({ frame: frame - 40, fps, config: { damping: 12 } });
  const paper2Scale = spring({ frame: frame - 60, fps, config: { damping: 12 } });
  const paper3Scale = spring({ frame: frame - 80, fps, config: { damping: 12 } });

  const frustrationOpacity = interpolate(frame, [120, 150], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: SLATE_900, justifyContent: "center", alignItems: "center" }}>
      {/* Paper stack */}
      <div style={{ position: "absolute", top: "25%", left: "50%", transform: "translateX(-50%)" }}>
        <div style={{
          width: 120, height: 160, backgroundColor: WHITE, borderRadius: 4,
          transform: `scale(${paperScale}) rotate(-5deg)`, position: "absolute", left: -80, top: 0,
          boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        }} />
        <div style={{
          width: 120, height: 160, backgroundColor: WHITE, borderRadius: 4,
          transform: `scale(${paper2Scale}) rotate(3deg)`, position: "absolute", left: 0, top: -10,
          boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        }} />
        <div style={{
          width: 120, height: 160, backgroundColor: WHITE, borderRadius: 4,
          transform: `scale(${paper3Scale}) rotate(-8deg)`, position: "absolute", left: 60, top: 5,
          boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        }} />
      </div>

      {/* Title */}
      <div style={{
        opacity: titleOpacity,
        transform: `translateY(${titleY}px)`,
        position: "absolute", top: "8%", textAlign: "center", width: "100%",
      }}>
        <div style={{ color: WHITE, fontSize: 48, fontWeight: 800, fontFamily: "sans-serif" }}>
          Daily reports...
        </div>
      </div>

      {/* Frustration text */}
      <div style={{
        opacity: frustrationOpacity,
        position: "absolute", bottom: "15%", textAlign: "center", width: "100%",
      }}>
        <div style={{ color: RED, fontSize: 36, fontWeight: 700, fontFamily: "sans-serif" }}>
          Still doing them on paper?
        </div>
        <div style={{ color: SLATE_400, fontSize: 20, marginTop: 10, fontFamily: "sans-serif" }}>
          Raken costs $66/month. There's a better way.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 2: Solution (8-18s = frames 240-540) ─────────────
const SolutionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneScale = spring({ frame, fps, config: { damping: 12 } });
  const checkmarks = [60, 100, 140, 180, 220];

  return (
    <AbsoluteFill style={{ backgroundColor: SLATE_900, justifyContent: "center", alignItems: "center" }}>
      {/* Phone mockup */}
      <div style={{
        width: 200, height: 360, backgroundColor: SLATE_700, borderRadius: 24,
        border: `3px solid ${SLATE_400}`, transform: `scale(${phoneScale})`,
        display: "flex", flexDirection: "column", padding: 16, overflow: "hidden",
      }}>
        {/* App header */}
        <div style={{
          backgroundColor: ORANGE, borderRadius: 8, padding: "8px 12px",
          marginBottom: 12,
        }}>
          <div style={{ color: WHITE, fontSize: 14, fontWeight: 700, fontFamily: "sans-serif" }}>
            JDL Daily Log
          </div>
        </div>

        {/* Form fields appearing */}
        {["Date", "Project", "Weather", "Workers", "Photos"].map((label, i) => {
          const fieldOpacity = interpolate(frame, [checkmarks[i], checkmarks[i] + 20], [0, 1], { extrapolateRight: "clamp" });
          return (
            <div key={label} style={{
              opacity: fieldOpacity,
              backgroundColor: "rgba(255,255,255,0.1)",
              borderRadius: 6, padding: "6px 10px", marginBottom: 6,
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <span style={{ color: SLATE_400, fontSize: 12, fontFamily: "sans-serif" }}>{label}</span>
              <span style={{ color: ORANGE, fontSize: 14 }}>&#10003;</span>
            </div>
          );
        })}
      </div>

      {/* Caption */}
      <div style={{
        position: "absolute", bottom: "12%", textAlign: "center", width: "100%",
        opacity: interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp" }),
      }}>
        <div style={{ color: WHITE, fontSize: 32, fontWeight: 700, fontFamily: "sans-serif" }}>
          Fill the form on your phone
        </div>
        <div style={{ color: ORANGE, fontSize: 20, marginTop: 8, fontFamily: "sans-serif" }}>
          5 minutes. That's it.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 3: PDF Output (18-28s = frames 540-840) ──────────
const PDFScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pdfScale = spring({ frame: frame - 10, fps, config: { damping: 10 } });
  const glowOpacity = interpolate(frame, [40, 80], [0, 0.6], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: SLATE_900, justifyContent: "center", alignItems: "center" }}>
      {/* Glow behind PDF */}
      <div style={{
        position: "absolute", width: 300, height: 400,
        background: `radial-gradient(circle, ${ORANGE}40 0%, transparent 70%)`,
        opacity: glowOpacity,
      }} />

      {/* PDF document */}
      <div style={{
        width: 220, height: 300, backgroundColor: WHITE, borderRadius: 8,
        transform: `scale(${pdfScale})`, padding: 16,
        boxShadow: "0 20px 60px rgba(249,115,22,0.3)",
      }}>
        {/* PDF header bar */}
        <div style={{
          backgroundColor: ORANGE, borderRadius: 4, height: 24, marginBottom: 12,
          display: "flex", alignItems: "center", paddingLeft: 8,
        }}>
          <span style={{ color: WHITE, fontSize: 10, fontWeight: 700, fontFamily: "sans-serif" }}>
            DAILY SITE LOG
          </span>
        </div>

        {/* PDF content lines */}
        {[80, 60, 90, 40, 70, 50, 85, 65].map((width, i) => (
          <div key={i} style={{
            width: `${width}%`, height: 6, backgroundColor: "#e2e8f0",
            borderRadius: 3, marginBottom: 6,
            opacity: interpolate(frame, [30 + i * 8, 40 + i * 8], [0, 1], { extrapolateRight: "clamp" }),
          }} />
        ))}

        {/* Photo placeholder */}
        <div style={{
          width: "60%", height: 40, backgroundColor: "#f1f5f9", borderRadius: 4,
          marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center",
          opacity: interpolate(frame, [120, 140], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <span style={{ fontSize: 20 }}>&#128247;</span>
        </div>

        {/* Signature line */}
        <div style={{
          marginTop: 12, borderTop: `1px solid ${SLATE_400}`, paddingTop: 4,
          opacity: interpolate(frame, [160, 180], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          <span style={{ color: SLATE_400, fontSize: 8, fontFamily: "sans-serif" }}>Signature</span>
        </div>
      </div>

      {/* Caption */}
      <div style={{
        position: "absolute", bottom: "10%", textAlign: "center", width: "100%",
      }}>
        <div style={{
          color: WHITE, fontSize: 32, fontWeight: 700, fontFamily: "sans-serif",
          opacity: interpolate(frame, [60, 80], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          Professional PDF. Instantly.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 4: CTA (28-30s = frames 840-900) ─────────────────
const CTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 8 } });
  const priceOpacity = interpolate(frame, [20, 35], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: SLATE_900, justifyContent: "center", alignItems: "center" }}>
      {/* Logo */}
      <div style={{ textAlign: "center", transform: `scale(${logoScale})` }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 12,
        }}>
          <div style={{
            backgroundColor: ORANGE, color: WHITE, fontSize: 32, fontWeight: 800,
            padding: "8px 16px", borderRadius: 12, fontFamily: "sans-serif",
          }}>
            JDL
          </div>
          <div style={{ color: WHITE, fontSize: 28, fontWeight: 700, fontFamily: "sans-serif" }}>
            Jobsite Daily Log
          </div>
        </div>
      </div>

      {/* Price */}
      <div style={{
        position: "absolute", bottom: "30%", textAlign: "center", width: "100%",
        opacity: priceOpacity,
      }}>
        <div style={{
          color: ORANGE, fontSize: 42, fontWeight: 800, fontFamily: "sans-serif",
        }}>
          $25 one-time
        </div>
        <div style={{ color: SLATE_400, fontSize: 18, marginTop: 8, fontFamily: "sans-serif" }}>
          No subscriptions. No per-user fees. Forever.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Main Composition ────────────────────────────────────────
export const DailyLogVideo: React.FC = () => {
  return (
    <>
      <Composition
        id="DailyLogVideo"
        component={VideoComposition}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
    </>
  );
};

const VideoComposition: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* Scene 1: Pain — 0-8s (frames 0-240) */}
      <Sequence from={0} durationInFrames={240}>
        <PainScene />
      </Sequence>

      {/* Scene 2: Solution — 8-18s (frames 240-540) */}
      <Sequence from={240} durationInFrames={300}>
        <SolutionScene />
      </Sequence>

      {/* Scene 3: PDF — 18-28s (frames 540-840) */}
      <Sequence from={540} durationInFrames={300}>
        <PDFScene />
      </Sequence>

      {/* Scene 4: CTA — 28-30s (frames 840-900) */}
      <Sequence from={840} durationInFrames={60}>
        <CTAScene />
      </Sequence>
    </AbsoluteFill>
  );
};
