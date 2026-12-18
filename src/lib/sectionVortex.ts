import { makeSprite } from "./sparkSprite";

export const TURN_MS = 1120;

// A separate live layer keeps the trails sharp while the two page snapshots turn.
export function createVortex(direction: number) {
  const canvas = document.createElement("canvas");
  canvas.className = "section-vortex";
  canvas.setAttribute("aria-hidden", "true");
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio, 1.5);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const star = makeSprite(true);
  const glow = makeSprite(false);
  const radius = Math.hypot(width, height) * 0.6;
  const count = Math.min(1100, Math.round(radius * 1.2));
  const particles = Array.from({ length: count }, (_, i) => ({
    depth: Math.random() ** 1.7 * 9 + 0.8,
    phase: i * Math.PI / 2 + (Math.random() - 0.5) * (i % 3 ? 0.75 : 6),
    size: 0.4 + Math.random(),
    tail: Math.random() ** 3 * 0.23,
    glint: i % 17 === 0,
  }));

  ctx.scale(dpr, dpr);
  ctx.translate(width / 2, height / 2);
  ctx.globalCompositeOperation = "lighter";
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.56);
  halo.addColorStop(0, "#fff5d8");
  halo.addColorStop(0.05, "#ffb545bb");
  halo.addColorStop(0.26, "#dd751539");
  halo.addColorStop(1, "#ffb53700");

  let frame = 0;
  let start = 0;
  function paint(now: number) {
    if (!ctx) return;
    const t = Math.max(0, (now - start) / TURN_MS);
    ctx.clearRect(-width / 2, -height / 2, width, height);
    if (t >= 1) {
      canvas.remove();
      return;
    }

    const pulse = Math.sin(Math.PI * t) ** 4;
    ctx.save();
    ctx.rotate(direction * (t - 0.5) * 3 - 0.32);
    ctx.scale(1, 1 - pulse * 0.37);
    ctx.globalAlpha = pulse ** 2;
    ctx.fillStyle = halo;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

    // Perspective projection along four loose spiral arms. Outer sparks travel
    // faster than distant ones as the camera dives into and out of the center.
    for (const p of particles) {
      const z = p.depth * (0.8 + 0.4 * pulse);
      const r = radius / z;
      const angle = p.phase + direction * (Math.log(z) * 1.9 + (t - 0.5) * (4 + 2 / z));
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      const size = (p.glint ? 30 : 15) * p.size / Math.sqrt(z);
      if (p.tail > 0.01) {
        ctx.globalAlpha = pulse * 0.46 * p.size;
        ctx.strokeStyle = "#ffc166";
        ctx.lineWidth = 1.9 * p.size / Math.sqrt(z);
        ctx.beginPath();
        ctx.arc(0, 0, r, angle - direction * p.tail * pulse, angle, direction < 0);
        ctx.stroke();
      }
      ctx.globalAlpha = pulse;
      ctx.drawImage(p.glint ? star : glow, x - size / 2, y - size / 2, size, size);
    }
    ctx.restore();
    frame = requestAnimationFrame(paint);
  }

  return {
    canvas,
    play(from = 0) {
      start = performance.now() - TURN_MS * from;
      frame = requestAnimationFrame(paint);
    },
    stop() {
      cancelAnimationFrame(frame);
      canvas.remove();
    },
  };
}
