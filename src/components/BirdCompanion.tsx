"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createGoldfinch } from "@/lib/goldfinch";

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));

export default function BirdCompanion() {
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const perch = document.querySelector<HTMLElement>(".portrait");
    const bird = button.current;
    const canvas = bird?.querySelector("canvas");
    if (!perch || !bird || !canvas) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let model: ReturnType<typeof createGoldfinch> = null;
    try {
      model = createGoldfinch(canvas);
    } catch {
      // The original illustrated companion also works without WebGL.
    }
    const fallback = () => {
      model?.dispose();
      model = null;
      bird.dataset.rendered = "false";
    };
    canvas.addEventListener("webglcontextlost", fallback);

    let frame = 0, previous = 0, lastDraw = 0, flightStart = -Infinity, lastPointer = -Infinity;
    let x = 0, y = 0, yaw = 0.5, pitch = 0, speed = 0;
    let pointerX = 0, pointerY = 0, hovering = false;
    let rect = perch.getBoundingClientRect();
    let docked = false;
    const measure = () => {
      rect = perch.getBoundingClientRect();
      docked = rect.bottom < 145 || rect.top > innerHeight;
      bird.dataset.header = String(docked && innerWidth < 1360);
      bird.dataset.docked = String(docked);
    };
    const look = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      lastPointer = performance.now();
    };

    function animate(now: number) {
      if (!bird) return;
      const reduced = motion.matches;
      const dt = Math.min(0.08, (now - previous) / 1000);
      const t = reduced ? 0 : now / 1000;
      const u = clamp((now - flightStart) / 2050, 0, 1);
      const flying = u < 1 && !reduced;
      const follow = !reduced && now - lastPointer < 2600;
      const blend = reduced || !previous ? 1 : 1 - Math.exp(-dt * 9);
      // Once the portrait scrolls away, use the page margin or the empty header space.
      const narrow = innerWidth <= 800;
      const header = docked && innerWidth < 1360;
      let tx = rect.left + rect.width * 0.045;
      let ty = rect.top + rect.height * (narrow ? 0.27 : 0.76);
      if (header) {
        tx = innerWidth < 1024 ? innerWidth / 2 : Math.max(0, (innerWidth - 1280) / 2) + 93;
        ty = 40;
      } else if (docked) {
        tx = innerWidth - 40;
        ty = innerHeight - 68 - (1 + Math.sin(t * 0.43)) * innerHeight * 0.21;
      }
      if (flying) {
        const arc = Math.sin(Math.PI * u);
        if (header) {
          tx += Math.sin(2 * Math.PI * u) * Math.min(innerWidth * 0.32, 185) * arc;
          ty += Math.min(innerHeight * 0.52, 370) * arc;
        } else {
          const reach = docked ? -Math.min(innerWidth * 0.6, 450) : rect.width * 0.94;
          tx += reach * arc * arc;
          ty += (narrow && !docked ? 1 : -1) * (Math.sin(2 * Math.PI * u) * 0.29 + arc * 0.36)
            * (docked ? Math.min(innerHeight, 480) : rect.height);
        }
      }
      if (!reduced) {
        tx += Math.sin(t * 1.18) * 5;
        ty += Math.sin(t * 2.5) * 6;
      }
      tx = clamp(tx, 41, innerWidth - 40);
      ty = clamp(ty, header ? 34 : 110, innerHeight - 48);
      const dx = tx - x, dy = ty - y;
      x += dx * blend;
      y += dy * blend;
      const moving = previous && Math.hypot(dx,dy) > 16;
      const aim = follow ? clamp((pointerX - x) / 245, -1.05, 1.05) : docked && !header ? -0.6 : 0.62;
      yaw += ((flying ? clamp(dx / 35, -1.25, 1.25) : aim) - yaw) * blend;
      pitch += ((follow ? clamp((pointerY - y) / 460, -0.3, 0.38) : -0.05) - pitch) * blend;
      speed += ((reduced ? 0 : flying || moving || hovering ? 1 : 0.12) - speed) * blend;
      const bank = reduced || !previous ? 0 : clamp(-dx / 215, -0.36, 0.36);
      const scale = (docked ? 0.66 : 1) + (flying ? Math.sin(u * Math.PI) * 0.28 : 0);
      bird.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${scale})`;
      bird.style.setProperty("--facing", yaw < 0 ? "-1" : "1");
      if (model && (!previous || now - lastDraw >= (speed > 0.3 ? 15 : 32) || reduced)) {
        lastDraw = now;
        model.draw(t, yaw, pitch, speed, bank);
        bird.dataset.rendered = "true";
      }
      previous = now;
      if (!reduced) frame = requestAnimationFrame(animate);
    }

    const refresh = () => {
      measure();
      if (motion.matches) animate(performance.now());
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      measure();
      animate(performance.now());
    };
    const fly = () => {
      if (motion.matches) {
        yaw = -yaw;
        model?.draw(0, yaw, 0, 0, 0);
        bird.style.setProperty("--facing", yaw < 0 ? "-1" : "1");
      } else if (performance.now() - flightStart > 2050) {
        flightStart = performance.now();
      }
    };
    const enter = () => { hovering = true; };
    const leave = () => { hovering = false; };
    const resize = new ResizeObserver(refresh);
    resize.observe(perch);
    window.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("resize", refresh);
    window.addEventListener("pointermove", look, { passive: true });
    bird.addEventListener("pointerenter", enter);
    bird.addEventListener("pointerleave", leave);
    bird.addEventListener("click", fly);
    motion.addEventListener("change", reset);
    reset();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      motion.removeEventListener("change", reset);
      window.removeEventListener("scroll", refresh);
      window.removeEventListener("resize", refresh);
      window.removeEventListener("pointermove", look);
      bird.removeEventListener("pointerenter", enter);
      bird.removeEventListener("pointerleave", leave);
      bird.removeEventListener("click", fly);
      canvas.removeEventListener("webglcontextlost", fallback);
      model?.dispose();
    };
  }, []);

  return (
    <button ref={button} className="bird-companion" type="button"
      aria-label="Play with the golden bird" title="Click to make me fly">
      <Image src="/bird_transparent.png" width={150} height={150} alt="" />
      <canvas aria-hidden="true" />
    </button>
  );
}
