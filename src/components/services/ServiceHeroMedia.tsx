import Link from "next/link";
import { getProject, type Project } from "@/data/projects";
import type { Service } from "@/data/services";
import { InViewVideo } from "@/components/ui/InViewVideo";
import { WebShowcase } from "./WebShowcase";

/** A real project film, playing, with a link to its case study. */
function Film({ project, className, narrow = false }: { project: Project; className?: string; narrow?: boolean }) {
  const t = project.thumbnail;
  if (!project.previewVideo || !t) return null;
  return (
    <Link href={`/work/${project.slug}`} data-card data-cursor="View" className={className ? `group relative block ${className}` : "group relative block"}>
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-bg-2" style={{ aspectRatio: `${t.width} / ${t.height}` }}>
        <InViewVideo src={project.previewVideo} poster={t.src} eager className="absolute inset-0 transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]" />
        <span className="label-mono absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1.5 text-white backdrop-blur-sm">
          Real project
        </span>
      </div>
      <p className="mt-3 flex items-baseline justify-between gap-4 text-[0.95rem] text-fg">
        <span>{project.title}</span>
        <span className={narrow ? "label-mono whitespace-nowrap text-fg-3 transition-colors group-hover:text-fg max-sm:hidden" : "label-mono whitespace-nowrap text-fg-3 transition-colors group-hover:text-fg"}>Watch ↳</span>
      </p>
    </Link>
  );
}

const VIDEO_PAIR = ["founder-story-edit", "short-form-campaign-cutdowns"];

/** Projects the hero already plays (so the page doesn't show them twice). */
export function heroProjectSlugs(service: Service): string[] {
  if (service.visual === "web") return [];
  if (service.slug === "video-editing") return VIDEO_PAIR;
  return service.heroWork ? [service.heroWork] : [];
}

/**
 * The service page's hero visual is proof, not decoration: a real film from that discipline (two vertical edits for
 * video editing), or — for interactive websites — the live 3D configurator itself.
 */
export function ServiceHeroMedia({ service }: { service: Service }) {
  if (service.visual === "web") return <WebShowcase caption="A live demo product — drag it, change the finish, take it apart. This is the kind of thing we build." />;
  if (service.slug === "video-editing") {
    const pair = VIDEO_PAIR.map(getProject).filter((p): p is Project => Boolean(p));
    return (
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        {pair.map((p) => (
          <Film key={p.slug} project={p} narrow />
        ))}
      </div>
    );
  }
  const project = service.heroWork ? getProject(service.heroWork) : undefined;
  return project ? <Film project={project} /> : null;
}
