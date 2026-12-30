import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#090907",
          borderRadius: "36px",
          border: "4px solid #6C5636",
        }}
      >
        <svg width="180" height="180" viewBox="0 0 64 64" fill="none">
          <rect width="64" height="64" fill="#090907" />
          <rect x="4" y="4" width="56" height="56" stroke="#6C5636" strokeWidth="2.2" />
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
          <line x1="22.5" y1="27" x2="39.5" y2="35.5" stroke="#899D73" strokeWidth="2.6" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
