"use client";

import { useState, type PointerEvent } from "react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { projects, skillCategories } from "@/lib/data";
import { followSectionLink } from "@/lib/sectionNavigation";
import styles from "./Skills.module.css";

function Stack({ active, select }: { active: number; select: (i: number) => void }) {

  function tilt(event: PointerEvent<HTMLDivElement>) {
    const stage = event.currentTarget;
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    stage.style.setProperty("--turn", `${x * 29}deg`);
    stage.style.setProperty("--lean", `${-y * 16}deg`);
  }

  return (
    <div className={styles.stage}
      onPointerMove={tilt}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty("--turn");
        event.currentTarget.style.removeProperty("--lean");
      }}>
      <div className={styles.stack}>
        <svg width="0" height="0" aria-hidden="true">
          <defs>
            <linearGradient id="silicon" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#53504b" />
              <stop offset=".48" stopColor="#252526" />
              <stop offset="1" stopColor="#111113" />
            </linearGradient>
            <linearGradient id="lit" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#f2c877" />
              <stop offset=".4" stopColor="#956129" />
              <stop offset=".8" stopColor="#44311d" />
              <stop offset="1" stopColor="#ce8f3c" />
            </linearGradient>
            <linearGradient id="edge">
              <stop stopColor="#fff" stopOpacity=".6" />
              <stop offset=".14" stopColor="#fff" stopOpacity="0" />
              <stop offset=".48" stopColor="#fff" stopOpacity=".35" />
              <stop offset=".52" stopColor="#000" stopOpacity=".4" />
              <stop offset=".9" stopColor="#000" stopOpacity=".15" />
              <stop offset="1" stopColor="#fff" stopOpacity=".65" />
            </linearGradient>
            <path id="plate" d="M14 81 209 5 Q220 1 231 5 L426 81 Q441 88 426 95 L231 171 Q220 175 209 171 L14 95 Q-1 88 14 81Z" />
            <path id="bevel" d="M6.5 88v11 Q7 104 14 106 L209 182 Q220 186 231 182 L426 106 Q433 104 433.5 99 V88 L220 168Z" />
            <g id="traces" strokeWidth="1.6" fill="none" stroke="currentColor">
              {[0,90,180,270].map(angle => (
                <g key={angle} transform={`rotate(${angle})`}>
                  {[-54,-36,-18,0,18,36,54].map((y, i) => (
                    <g key={y}>
                      <path d={`M68 ${y} h${i % 2 ? 24 : 10} l16 ${i<3 ? -16 : 16} H136`} />
                      <circle cx="140" cy={y + (i<3 ? -16 : 16)} r="3" />
                    </g>
                  ))}
                </g>
              ))}
              <rect x="-68" y="-68" width="136" height="136" rx="14" />
              <rect x="-59" y="-59" width="118" height="118" rx="9" />
              <rect x="-141" y="-141" width="282" height="282" rx="10" strokeDasharray="3 6" />
            </g>
          </defs>
        </svg>
        {skillCategories.map(({id, title, icon: Symbol}, i) => {
          const selected = i === active;
          return (
            <button type="button" key={id} aria-label={`Show ${title}`} aria-pressed={selected}
              className={styles.plate} onClick={() => select(i)}
              style={{ top: `${6 + i * 11}%`, zIndex: skillCategories.length - i }}>
              <svg viewBox="0 0 440 190" aria-hidden="true">
                <use href="#bevel" fill={selected ? "#f1af47" : "#393939"} stroke="currentColor" />
                <use href="#bevel" fill="url(#edge)" />
                <use href="#plate" fill={selected ? "url(#lit)" : "url(#silicon)"} stroke="currentColor" strokeWidth="1.5" />
                <use href="#traces" transform="translate(220 88) scale(1 .39) rotate(45)" opacity={selected ? 0.75 : 0.35} />
                {selected && <Symbol x="191" y="59" width="58" height="58" strokeWidth="1.5" />}
                <text x="0" y="0" transform="translate(40 96) skewY(21)" fontSize="15" fill="currentColor">0{i+1}</text>
                {[0,1,2].map(k => <circle key={k} r="2.3" fill="currentColor" cx={362+k*10} cy={125-3.9*k} />)}
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Skills() {
  const [active, select] = useState(0);
  return (
    <section id="skills" className="relative py-24 sm:py-32">
      <div className="section-body max-w-6xl mx-auto px-6">
        <SectionHeading title="Skills in" highlight="action" />
        <div className={styles.explorer}>
          <Stack active={active} select={select} />
          <div className={styles.selector}>
            {skillCategories.map(({ id, title, icon: Icon, skills, example, projectId }, i) => {
              const selected = active === i;
              const project = projects.find(item => item.id === projectId);
              return (
                <div key={id} className={styles.row}>
                  <h3>
                    <button type="button" aria-expanded={selected} aria-controls={`tools-${id}`}
                      onClick={() => select(selected ? -1 : i)}>
                      <small>0{i+1}</small><Icon size={21} /> {title}
                      {selected ? <Minus size={17} /> : <Plus size={17} />}
                    </button>
                  </h3>
                  <div id={`tools-${id}`} hidden={!selected} className={styles.detail}>
                    <ul>{skills.map(tool => <li key={tool}>{tool}</li>)}</ul>
                    <p>{example}</p>
                    {project && (
                      <a href={`#${project.id}`} onClick={event => {
                        const details = document.getElementById(project.id)?.querySelector("details");
                        if (details) details.open = true;
                        followSectionLink(event);
                      }}>View {project.title} <ArrowUpRight size={16} /></a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
