import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt =
  "Valence Atelier — Global Digital Product Studio & Custom Software Engineering";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#090907",
          backgroundImage:
            "radial-gradient(circle at 82% 24%, rgba(137, 157, 115, 0.16) 0%, rgba(108, 86, 54, 0.12) 38%, rgba(9, 9, 7, 0) 70%)",
          padding: "56px 64px",
          color: "#E9E5DC",
          fontFamily: "sans-serif",
          border: "1px solid rgba(108, 86, 54, 0.35)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <svg
              width="56"
              height="56"
              viewBox="0 0 64 64"
              fill="none"
            >
              <rect width="64" height="64" fill="#141410" />
              <rect
                x="4"
                y="4"
                width="56"
                height="56"
                stroke="#6C5636"
                strokeWidth="2.2"
              />
              <path
                d="M13 19L23.5 43.5L34 19"
                stroke="#E9E5DC"
                strokeWidth="3.2"
                strokeLinecap="butt"
                strokeLinejoin="miter"
              />
              <path
                d="M27.5 45L38 20.5L48.5 45"
                stroke="#E9E5DC"
                strokeWidth="3.2"
                strokeLinecap="butt"
                strokeLinejoin="miter"
              />
              <line
                x1="22.5"
                y1="27"
                x2="39.5"
                y2="35.5"
                stroke="#899D73"
                strokeWidth="2.6"
              />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 700,
                  letterSpacing: "0.22em",
                  color: "#E9E5DC",
                }}
              >
                VALENCE ATELIER
              </span>
              <span
                style={{
                  fontSize: "12px",
                  letterSpacing: "0.24em",
                  color: "#899D73",
                  marginTop: "4px",
                }}
              >
                GLOBAL DIGITAL ARCHITECTURE
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              border: "1px solid rgba(137, 157, 115, 0.35)",
              padding: "10px 18px",
              borderRadius: "999px",
              fontSize: "13px",
              letterSpacing: "0.14em",
              color: "#E9E5DC",
              backgroundColor: "rgba(20, 20, 16, 0.8)",
            }}
          >
            <span>INDIA BASE (INR ₹) · 195 MARKETS</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.02em",
              maxWidth: "960px",
            }}
          >
            Your vision. Our creativity. Technology built around your business.
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#85847D",
              maxWidth: "880px",
            }}
          >
            Bespoke websites, SaaS platforms, AI systems, and iOS &amp; Android applications engineered in India for global teams.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(108, 86, 54, 0.3)",
            paddingTop: "24px",
            fontSize: "15px",
            color: "#85847D",
          }}
        >
          <span>Web · E-Commerce · SaaS · Mobile · AI Automation</span>
          <span style={{ color: "#899D73" }}>Start Your Project →</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
