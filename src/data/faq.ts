import { formatPrice, getService } from "./services";

const p = (slug: Parameters<typeof getService>[0]) => {
  const s = getService(slug);
  return `${s.label} from ${formatPrice(s.price.from)} (${s.price.scope})`;
};

/** The home page's questions — the ones people ask before they spend anything. Prices come from data/services.ts. */
export const homeFaqs = [
  {
    question: "How much does it cost?",
    answer: `Every service has a clear starting price: ${p("saas-animation")}, ${p("3d-animation")}, ${p("video-editing")} and ${p("interactive-websites")}. Your project gets one fixed quote before anything starts.`,
  },
  {
    question: "How do we start?",
    answer:
      "Send a short brief — through the form, on WhatsApp or on a call. Tell us what you're making, who it's for and when you need it. We reply with questions or a fixed quote.",
  },
  {
    question: "What do you need from us?",
    answer:
      "Whatever you already have: your product's UI or Figma files, CAD files or photos, raw footage, brand guidelines. If something's missing, we'll tell you exactly what.",
  },
  {
    question: "How do revisions work?",
    answer:
      "Review rounds are agreed in your quote and happen at every stage — script, style, animation or build — so your feedback lands early, where changes are quickest.",
  },
  {
    question: "Which formats do we get?",
    answer:
      "Whatever your channels need — widescreen, vertical and square video, stills, or a live website. Formats are listed in the quote, so there are no surprises at delivery.",
  },
];
