import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProcessTimeline } from "./ProcessTimeline";
import { clientProcess } from "@/data/process";

export const studioProcess = clientProcess.map((s) => ({ title: s.title.toUpperCase(), description: s.text }));

/** SECTION 6 — Studio process (brief §13). */
export function ProcessSection() {
  return (
    <section aria-labelledby="process-title" className="section-y relative border-t border-line bg-bg-2/40">
      <div className="container-x">
        <SectionHeading
          id="process-title"
          label="05 / Our approach"
          headline={"FROM IDEA\nTO *IMPACT.*"}
          description="A thoughtful creative process, from the first conversation to the final delivery."
        />
        <div className="mt-16 md:mt-24">
          <ProcessTimeline steps={studioProcess} />
        </div>
      </div>
    </section>
  );
}
