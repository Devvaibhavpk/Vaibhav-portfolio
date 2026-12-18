import { useRef, type PointerEvent } from "react";
import { followSectionLink } from "@/lib/sectionNavigation";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Download, Mail } from "lucide-react";
import { heroData, socialLinks } from "@/lib/data";
import { GithubIcon, LinkedinIcon } from "./SocialIcons";

function Contours() {
  return (
    <svg className="contours" viewBox="0 0 1440 820" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="engraving">
          <stop stopColor="#d6ab67" stopOpacity=".38" />
          <stop offset=".32" stopColor="#d6ab67" stopOpacity=".07" />
          <stop offset=".8" stopColor="#efc77b" stopOpacity=".5" />
          <stop offset="1" stopColor="#efc77b" stopOpacity=".24" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#engraving)" strokeWidth=".7">
        {Array.from({ length: 34 }, (_, i) => (
          <path key={i} d={`M-10 ${545 + i*7} C320 ${875-i*6} 560 ${615+i*6} 880 ${614-i*4} S1220 ${205+i*13} 1460 ${162+i*8}`} />
        ))}
      </g>
    </svg>
  );
}

export default function Hero() {
  const portrait = useRef<HTMLDivElement>(null);
  function tilt(event?: PointerEvent<HTMLElement>) {
    if (!portrait.current || event?.pointerType === "touch") return;
    const bounds = event?.currentTarget.getBoundingClientRect();
    const x = event && bounds ? (event.clientX - bounds.left) / bounds.width - 0.5 : 0;
    const y = event && bounds ? (event.clientY - bounds.top) / bounds.height - 0.5 : 0;
    portrait.current.style.setProperty("--pitch", (-y * 14) + "deg");
    portrait.current.style.setProperty("--yaw", (x * 20) + "deg");
  }

  return (
    <section id="home" onPointerMove={tilt} onPointerLeave={() => tilt()}>
      <Contours />
      <div className="section-body intro max-w-7xl mx-auto px-6">
        <div className="intro-copy">
          <h1>Vaibhav <em>P K</em></h1>
          <p className="role">{heroData.headline}</p>
          <p className="summary">{heroData.introduction}</p>
          <div className="actions">
            <a href="#projects" onClick={followSectionLink}>View projects <ArrowUpRight size={19} /></a>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">
              <Download size={17} /> Résumé
            </a>
          </div>
          <div className="connections">
            <a href={socialLinks.github} aria-label="GitHub"><GithubIcon size={21} /></a>
            <a href={socialLinks.linkedin} aria-label="LinkedIn"><LinkedinIcon size={20} /></a>
            <a href={`mailto:${socialLinks.email}`} aria-label="Email Vaibhav"><Mail size={22} strokeWidth={1.6} /></a>
          </div>
        </div>
        <div className="portrait" ref={portrait}>
          <div className="portrait-image">
            <Image src="/vaibhav-portrait.webp" alt={heroData.name} fill loading="eager" fetchPriority="high" sizes="(max-width: 800px) 92vw, 740px" />
          </div>
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </div>
      </div>
      <a className="explore" href="#about" onClick={followSectionLink}><ArrowDown size={15} /> Scroll to explore</a>
    </section>
  );
}
