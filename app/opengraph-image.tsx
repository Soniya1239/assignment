import { ImageResponse } from "next/og";

export const alt = "MeterLine — LLM Cost Optimizer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #020617 0%, #0f172a 55%, #052e22 100%)",
          color: "#f1f5f9",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
            marginBottom: "28px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              background: "#34d399",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "34px",
              fontWeight: 700,
              color: "#022c22",
            }}
          >
            M
          </div>
          <div style={{ fontSize: "28px", color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            MeterLine
          </div>
        </div>
        <div
          style={{
            fontSize: "76px",
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            maxWidth: "900px",
          }}
        >
          MeterLine — LLM Cost Optimizer
        </div>
        <div
          style={{
            marginTop: "28px",
            fontSize: "32px",
            lineHeight: 1.35,
            color: "#6ee7b7",
            maxWidth: "820px",
          }}
        >
          Stop overpaying for LLM APIs. Deterministic savings across 18 models.
        </div>
        <div
          style={{
            position: "absolute",
            bottom: "56px",
            left: "80px",
            display: "flex",
            gap: "12px",
          }}
        >
          {["Model Downgrade", "Prompt Caching", "Batch Pricing", "Routing", "Committed Capacity"].map(
            (lever) => (
              <div
                key={lever}
                style={{
                  fontSize: "18px",
                  color: "#a7f3d0",
                  border: "1px solid #065f46",
                  borderRadius: "999px",
                  padding: "8px 18px",
                  background: "rgba(52, 211, 153, 0.08)",
                }}
              >
                {lever}
              </div>
            )
          )}
        </div>
      </div>
    ),
    size
  );
}
