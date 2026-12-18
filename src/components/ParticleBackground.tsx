"use client";

import { useEffect, useRef } from "react";
import { makeSprite } from "@/lib/sparkSprite";

type Point = { x: number; y: number };
type Dust = Point & { vx: number; vy: number; size: number; color: string };
type Spark = Point & {
  dx: number;
  dy: number;
  start: number;
  life: number;
  size: number;
  star: boolean;
  burst: boolean;
};

const tau = Math.PI * 2;

function makeDust(width: number, height: number): Dust[] {
  const count = Math.min(Math.floor(width * height / 25000), 50);
  return Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    size: Math.random() * 2 + 0.5,
    color: Math.random() > 0.7
      ? `rgba(233,198,131,${Math.random() * 0.6 + 0.2})`
      : `rgba(255,255,255,${Math.random() * 0.3 + 0.05})`,
  }));
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const star = makeSprite(true);
    const ember = makeSprite(false);
    const sparks: Spark[] = [];
    let dust: Dust[] = [];
    let pointer: Point | null = null;
    let ripple: (Point & { start: number }) | null = null;
    let frame = 0;
    let lastFrame = 0;

    const resetPointer = () => { pointer = null; };
    const reset = () => {
      cancelAnimationFrame(frame);
      pointer = ripple = null;
      sparks.length = 0;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      dust = makeDust(canvas.width, canvas.height);
      lastFrame = performance.now();
      if (!motion.matches) frame = requestAnimationFrame(animate);
    };

    const emit = (x: number, y: number, start: number, angle: number, burst: boolean) => {
      const distance = burst ? 35 + Math.random() * 90 : 5 + Math.random() * 23;
      sparks.push({
        x, y, start, burst,
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance - (burst ? 0 : 12),
        life: (burst ? 650 : 390) + Math.random() * 350,
        size: (burst ? 14 : 9) + Math.random() * 13,
        star: Math.random() < (burst ? 0.36 : 0.23),
      });
      if (sparks.length > 128) sparks.shift();
    };

    const move = (event: PointerEvent) => {
      if (motion.matches || !event.isPrimary) return;
      const { clientX: x, clientY: y } = event;
      const now = performance.now();
      const dx = x - (pointer?.x ?? x);
      const dy = y - (pointer?.y ?? y);
      const distance = Math.hypot(dx, dy);
      if (pointer && distance < 7) return;

      // Sample by distance so high-frequency mice don't produce denser trails.
      const steps = Math.max(1, Math.min(10, Math.floor(distance / 7)));
      for (let i = 0; i < steps; i++) {
        emit(x - dx * i / steps, y - dy * i / steps, now, Math.random() * tau, false);
      }
      pointer = { x, y };
    };

    const press = (event: PointerEvent) => {
      if (motion.matches || !event.isPrimary || event.button !== 0) return;
      const { clientX: x, clientY: y } = event;
      const start = performance.now();
      pointer = { x, y };
      ripple = { x, y, start };
      const count = event.pointerType === "touch" ? 22 : 30;
      for (let i = 0; i < count; i++) {
        emit(x, y, start, tau * (i + Math.random()) / count, true);
      }
    };

    const release = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") resetPointer();
    };

    const drawSparks = (now: number) => {
      if (!ripple && !sparks.length) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      if (ripple) {
        const t = Math.min(1, Math.max(0, now - ripple.start) / 480);
        ctx.globalAlpha = 0.55 * (1 - t) ** 2;
        ctx.strokeStyle = "#ffd688";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, 6 + 78 * (1 - (1 - t) ** 2), 0, tau);
        ctx.stroke();
        if (t === 1) ripple = null;
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        const t = Math.max(0, now - p.start) / p.life;
        if (t >= 1) {
          sparks.splice(i, 1);
          continue;
        }
        // Quick initial flash, then drag and a little gravity as the embers cool.
        const travel = 1 - (1 - t) ** (p.burst ? 3 : 1.6);
        const x = p.x + p.dx * travel;
        const y = p.y + p.dy * travel + 30 * t * t;
        const size = p.size * (1 - t * 0.65);
        ctx.globalAlpha = (1 - t) * (p.burst ? 1 : 0.85);
        if (p.burst && !p.star) {
          const tail = 0.2 * (1 - t) ** 3;
          ctx.strokeStyle = "#ffcb76";
          ctx.lineWidth = size / 14;
          ctx.beginPath();
          ctx.moveTo(x - p.dx * tail, y - p.dy * tail);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
        ctx.drawImage(p.star ? star : ember, x - size / 2, y - size / 2, size, size);
      }
      ctx.restore();
    };

    const animate = (now: number) => {
      const step = Math.min(3, Math.max(0, now - lastFrame) * 0.06);
      lastFrame = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const [i, p] of dust.entries()) {
        if (pointer) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 150) {
            const force = (1 - dist / 150) * 0.02 * step / dist;
            p.vx -= dx * force;
            p.vy -= dy * force;
          }
        }
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.vx *= 0.999 ** step;
        p.vy *= 0.999 ** step;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, tau);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = 0; j < i; j++) {
          const other = dust[j];
          const d = Math.hypot(p.x - other.x, p.y - other.y);
          if (d >= 100) continue;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(other.x, other.y);
          ctx.strokeStyle = `rgba(233,198,131,${(1 - d / 120) * 0.08})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
      drawSparks(now);
      frame = requestAnimationFrame(animate);
    };

    reset();
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    window.addEventListener("resize", reset, options);
    motion.addEventListener("change", reset, options);
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerdown", press, options);
    window.addEventListener("pointerup", release, options);
    window.addEventListener("pointercancel", resetPointer, options);
    document.addEventListener("pointerleave", resetPointer, options);
    window.addEventListener("blur", resetPointer, options);
    return () => {
      controller.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} id="particle-canvas" aria-hidden="true" />;
}
