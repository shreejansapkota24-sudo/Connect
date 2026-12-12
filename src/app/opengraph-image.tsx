import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Connect – Nepal's marketplace for verified local guides";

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
          background: "linear-gradient(135deg, #0F223D 0%, #1B365D 60%, #913200 100%)",
          color: "#FFFFFF",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: "#F25400",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              fontWeight: 900,
              color: "#FFFFFF",
            }}
          >
            C
          </div>
          <span style={{ fontSize: 36, fontWeight: 800 }}>Connect</span>
          <span
            style={{
              marginLeft: "auto",
              padding: "10px 22px",
              borderRadius: 999,
              background: "rgba(242,84,0,0.25)",
              border: "2px solid #F25400",
              fontSize: 20,
              fontWeight: 700,
              color: "#FDE3D4",
            }}
          >
            Nepal Local Guides
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.08, maxWidth: 960 }}>
            Explore Nepal with a local you can trust.
          </div>
          <div style={{ fontSize: 28, color: "#CBD5E1", maxWidth: 880 }}>
            Verified local guides · Direct price negotiation · Secure in-app booking · English & नेपाली
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, width: "100%", height: 6 }}>
          <div style={{ flex: 1, background: "#1D4ED8" }} />
          <div style={{ flex: 1, background: "#F8FAFC" }} />
          <div style={{ flex: 1, background: "#DC2626" }} />
          <div style={{ flex: 1, background: "#15803D" }} />
          <div style={{ flex: 1, background: "#F59E0B" }} />
        </div>
      </div>
    ),
    size,
  );
}
