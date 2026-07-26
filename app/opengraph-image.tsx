import { ImageResponse } from "next/og";
import * as demo from "@/sanity/lib/demo";

export const alt = demo.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Same bold face as `app/icon.tsx` — one fetch, reliable for OG generation. */
const IBM_PLEX_SANS_BOLD_URL =
  "https://fonts.gstatic.com/s/ibmplexsans/v23/zYXGKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1swZSAXcomDVmadSDDV5zAA.ttf";

export default async function OpenGraphImage() {
  const res = await fetch(IBM_PLEX_SANS_BOLD_URL);
  if (!res.ok) {
    throw new Error(`Failed to load Open Graph font: ${res.status}`);
  }
  const ibmPlexSansBold = await res.arrayBuffer();

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#ffffff",
        padding: "72px 80px",
        borderBottom: "12px solid #c8102e",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          fontFamily: "IBM Plex Sans",
          fontSize: 56,
          fontWeight: 700,
          color: "#0a0a0a",
          letterSpacing: "-0.02em",
          textTransform: "uppercase",
        }}
      >
        The Angle
        <div
          style={{
            width: 14,
            height: 14,
            marginLeft: 8,
            marginBottom: 28,
            borderRadius: 999,
            background: "#c8102e",
          }}
        />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
          maxWidth: 920,
        }}
      >
        <div
          style={{
            fontFamily: "IBM Plex Sans",
            fontSize: 42,
            fontWeight: 700,
            color: "#0a0a0a",
            lineHeight: 1.2,
            letterSpacing: "-0.02em",
          }}
        >
          News, analysis and perspective
        </div>
        <div
          style={{
            fontFamily: "IBM Plex Sans",
            fontSize: 28,
            fontWeight: 700,
            color: "#3f3f46",
            lineHeight: 1.4,
          }}
        >
          Independent reporting on politics, business, tech, and culture.
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        {
          name: "IBM Plex Sans",
          data: ibmPlexSansBold,
          style: "normal",
          weight: 700,
        },
      ],
    },
  );
}
