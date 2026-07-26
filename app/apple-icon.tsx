import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

const IBM_PLEX_SANS_BOLD_URL =
  "https://fonts.gstatic.com/s/ibmplexsans/v23/zYXGKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1swZSAXcomDVmadSDDV5zAA.ttf";

export default async function AppleIcon() {
  const res = await fetch(IBM_PLEX_SANS_BOLD_URL);
  if (!res.ok) {
    throw new Error(`Failed to load apple-icon font: ${res.status}`);
  }
  const ibmPlexSansBold = await res.arrayBuffer();

  return new ImageResponse(
    <div
      style={{
        background: "white",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: "IBM Plex Sans",
          fontSize: 118,
          fontWeight: 700,
          color: "#000000",
          lineHeight: 1,
        }}
      >
        A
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
