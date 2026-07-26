import type { MetadataRoute } from "next";
import * as demo from "@/sanity/lib/demo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: demo.title,
    short_name: "The Angle",
    description:
      "Independent news, analysis, and perspective on politics, business, tech, and culture.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
