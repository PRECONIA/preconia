import { ImageResponse } from "next/og";

/* Visuel de partage du hub CSAR (1200×630), généré au build. */

export const alt = "PRECONIA Aide au codage CSAR — les 146 actes de réadaptation, transcodage CSARR → CSAR";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(125deg, #2e1065 0%, #3b0764 45%, #5b21b6 75%, #a855f7 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#c4b5fd", textTransform: "uppercase" }}>
          PRECONIA · Aide au codage CSAR
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.05 }}>Codage CSAR</div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 18, color: "#f3e8ff" }}>
            146 actes de réadaptation · CSARR → CSAR
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 28 }}>
          {["07S07", "ALR+073 → 01S03", "T0–T4 · L1–L3 · QM…QC"].map((t) => (
            <div
              key={t}
              style={{
                display: "flex",
                padding: "10px 18px",
                borderRadius: 12,
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.25)",
                fontFamily: "monospace",
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
