import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#3d7d52,#1f4a2e)" }}>
        <svg width="120" height="120" viewBox="0 0 64 64">
          <path d="M14 50c0-20 15-33 34-35-2 20-15 35-34 35Z" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M14 50 35 29" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="51" cy="13" r="6" fill="#d4a52c" />
        </svg>
      </div>
    ),
    size,
  );
}
