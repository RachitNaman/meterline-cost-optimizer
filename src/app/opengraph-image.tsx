import { ImageResponse } from "next/og";
import { HERO } from "@/lib/landing-copy";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = HERO.headline;

export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f1f3fb", color: "#1c1a37", padding: 64 }}>
      <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>Overkill</div>
      <div style={{ display: "flex", fontSize: 112, fontWeight: 700, letterSpacing: -4, lineHeight: 1.05 }}>{HERO.headline}</div>
      <div style={{ display: "flex", height: 56, width: "100%" }}>
        <div style={{ display: "flex", width: "8%", background: "#3f3bcb" }} />
        <div style={{ display: "flex", width: "92%", background: "#c81e6a" }} />
      </div>
    </div>,
    size,
  );
}
