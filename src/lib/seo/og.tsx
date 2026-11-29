import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

interface OgInput {
  /** Small mono line above the headline */
  eyebrow: string;
  /** Headline markup: "\n" = line break, *word* = violet emphasis (same as the site's headlines) */
  headline: string;
  /** e.g. "From $350" */
  price?: string;
  /** e.g. "30-second animation · fixed quote first" */
  note?: string;
}

/** "*a* b" → [{text:"a", em:true}, {text:" b", em:false}] per line */
function parse(markup: string) {
  return markup.split("\n").map((line) => line.split(/(\*[^*]+\*)/).filter(Boolean).map((t) => (t.startsWith("*") ? { text: t.slice(1, -1), em: true } : { text: t, em: false })));
}

/**
 * The link preview people see when a page is pasted into WhatsApp, a DM or a post: on the site's lilac paper, the
 * real logo (unmodified PNG), what the page offers and what it costs. Built from the approved brand assets only.
 */
export async function ogImage({ eyebrow, headline, price, note }: OgInput) {
  const [logo, medium, mono] = await Promise.all([
    readFile(join(process.cwd(), "public/brand/taskelevate-logo-dark.png")),
    readFile(join(process.cwd(), "src/assets/fonts/SpaceGrotesk-Medium.woff")),
    readFile(join(process.cwd(), "src/assets/fonts/JetBrainsMono-Medium.woff")),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  const lines = parse(headline);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
          background: "#f6f3fe",
          backgroundImage: "radial-gradient(ellipse 70% 60% at 85% 110%, rgba(135,85,232,0.28), transparent 70%), radial-gradient(ellipse 50% 50% at 0% 0%, rgba(24,155,232,0.12), transparent 70%)",
          color: "#160c2b",
          fontFamily: "Space Grotesk",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img> */}
            <img src={logoSrc} width={207} height={60} alt="" />
            <div style={{ width: 1, height: 26, background: "rgba(22,12,43,0.25)", margin: "6px 18px 0" }} />
            <div style={{ fontFamily: "JetBrains Mono", fontSize: 18, letterSpacing: 6, color: "#4f4566", marginTop: 6 }}>STUDIOS</div>
          </div>
          <div style={{ fontFamily: "JetBrains Mono", fontSize: 16, letterSpacing: 4, color: "#675e80" }}>STUDIO.TASKELEVATE.COM</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "JetBrains Mono", fontSize: 20, letterSpacing: 4, color: "#7c3aed", textTransform: "uppercase", marginBottom: 22 }}>{eyebrow}</div>
          {lines.map((segs, i) => (
            <div key={i} style={{ display: "flex", fontSize: 84, fontWeight: 500, letterSpacing: -3, lineHeight: 1.02 }}>
              {segs.map((seg, j) => (
                <span key={j} style={{ color: seg.em ? "#7c3aed" : "#160c2b", whiteSpace: "pre" }}>
                  {seg.text}
                </span>
              ))}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: "JetBrains Mono" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {price && <div style={{ display: "flex", background: "#7c3aed", color: "#fff", borderRadius: 999, padding: "10px 20px", fontSize: 24, letterSpacing: 1 }}>{price.toUpperCase()}</div>}
            {note && <div style={{ marginLeft: price ? 20 : 0, fontSize: 20, letterSpacing: 2, color: "#4f4566", textTransform: "uppercase" }}>{note}</div>}
          </div>
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 2, color: "#160c2b" }}>GET A QUOTE →</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Space Grotesk", data: medium, weight: 500, style: "normal" },
        { name: "JetBrains Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
}
