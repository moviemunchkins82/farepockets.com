import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Default share image for pages that don't set their own (guides use their photo).
export const alt = "FarePockets: cheap flights, wherever you're going";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Inter, the site font (@fontsource/inter, OFL). The share image renderer reads
// .woff but not .woff2.
const fontDir = join(process.cwd(), "node_modules/@fontsource/inter/files");

export default async function OpengraphImage() {
  const [regular, bold, logoPng] = await Promise.all([
    readFile(join(fontDir, "inter-latin-400-normal.woff")),
    readFile(join(fontDir, "inter-latin-700-normal.woff")),
    readFile(join(process.cwd(), "public/brand/farepockets-logo-large-white.png")),
  ]);
  const logo = `data:image/png;base64,${logoPng.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #2f6369 0%, #3d7a81 100%)",
          color: "#ffffff",
          fontFamily: "Inter",
        }}
      >
        {/* The white-text logo (public/brand), 84px tall like the old mark. next/image does not work in share images. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" width={Math.round((84 * 2259) / 400)} height={84} />

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
            Cheap flights, wherever you&apos;re going
          </div>
          <div style={{ fontSize: 32, opacity: 0.88, maxWidth: 980 }}>
            Turkey, the Caucasus and Central Asia, plus popular US and UK routes
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
