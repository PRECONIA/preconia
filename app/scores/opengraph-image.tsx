import { ImageResponse } from "next/og";

/* Visuel de partage du hub PRECONIA Scores (1200×630), généré au build. */

export const alt = "PRECONIA Scores — échelles, scores et tests cliniques calculés en ligne";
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
          background: "linear-gradient(125deg, #3b1a05 0%, #5c2a06 40%, #92400e 72%, #d97706 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#fde68a", textTransform: "uppercase" }}>
          PRECONIA · Scores
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 74, fontWeight: 700, lineHeight: 1.05 }}>Échelles et scores cliniques</div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 18, color: "#fef3c7" }}>
            Calcul en ligne · interprétation sourcée · PDF
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 28 }}>
          {["Barthel", "NIHSS", "KOOS", "Berg", "6MWT", "MoCA"].map((t) => (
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
