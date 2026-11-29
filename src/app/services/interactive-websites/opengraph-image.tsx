import { formatPrice, getService } from "@/data/services";
import { ogImage, ogSize } from "@/lib/seo/og";

const service = getService("interactive-websites");

export const alt = `${service.label} — from ${formatPrice(service.price.from)} · Taskelevate Studios`;
export const size = ogSize;
export const contentType = "image/png";

/** The preview people see when this page is sent in a DM: the offer and its starting price. */
export default function OpengraphImage() {
  return ogImage({
    eyebrow: service.label,
    headline: service.page.headline,
    price: `From ${formatPrice(service.price.from)}`,
    note: `${service.price.scope} · fixed quote first`,
  });
}
