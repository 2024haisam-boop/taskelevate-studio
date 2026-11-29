import { ogImage, ogSize } from "@/lib/seo/og";

export const alt = "Taskelevate Studios — SaaS animation, 3D product films, interactive websites and video editing";
export const size = ogSize;
export const contentType = "image/png";

/** Home link preview: the mission and the lowest starting price. */
export default function OpengraphImage() {
  return ogImage({
    eyebrow: "SaaS animation · 3D · Websites · Video",
    headline: "We make products\nunderstood — *and wanted.*",
    price: "From $50",
    note: "Fixed quote before we start",
  });
}
