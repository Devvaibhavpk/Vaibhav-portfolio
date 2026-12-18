import { Plus } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { projects } from "@/lib/data";

function ProjectArt({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 440 190" preserveAspectRatio={id === "macrowatch" ? "none" : "xMidYMid meet"} className="project-art" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".8">
      {Array.from({ length: 32 }, (_, i) => {
        const angle = i * 5;
        switch (id) {
          case "pactus":
            return <rect key={i} x="151" y="26" width="138" height="138" rx="24" transform={`rotate(${angle} 220 95)`} />;
          case "macrowatch":
            return <path key={i} d={`M0 ${100+i*3} Q80 ${i} 145 ${100+i*2} T280 ${85-i} T450 ${80+i*3}`} />;
          case "margdrishti":
            return <ellipse key={i} cx="220" cy="95" rx="101" ry="41" transform={`rotate(${angle} 220 95)`} />;
          case "agriedge":
            return <path key={i} d={`M20 ${110+i*4} Q${140+i*6} ${-92+i*7} 420 ${152+i*3}`} />;
          default:
            return <rect key={i} x={92+i*4} y="40" width="110" height="110" rx="10" transform={`rotate(45 ${147+i*4} 95)`} />;
        }
      })}
    </svg>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="relative py-24 sm:py-32">
      <div className="section-body max-w-7xl mx-auto px-6">
        <SectionHeading title="Selected" highlight="projects" />
        <div className="project-grid">
          {projects.map(({ id, title, subtitle, description, technologies, highlights, icon: Icon }, i) => (
            <article key={id} id={id} tabIndex={-1} className="project">
              <div className="art-panel">
                <ProjectArt id={id} />
                <Icon size={26} />
              </div>
              <div className="project-copy">
                <small>0{i+1} / {highlights[0]}</small>
                <h3>{title}</h3>
                <p>{subtitle}</p>
                <details>
                  <summary>Project details <Plus size={18} /></summary>
                  <p>{description}</p>
                  <ul>{technologies.map(tech => <li key={tech}>{tech}</li>)}</ul>
                  <p className="focus-list">{highlights.join(" · ")}</p>
                </details>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
