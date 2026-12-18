// Paint each glow once. The four-point shape echoes the stars on the portrait.
export function makeSprite(star: boolean) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 96;
  const ctx = sprite.getContext("2d")!;
  ctx.translate(48, 48);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 48);
  halo.addColorStop(0, "#ffdf87");
  halo.addColorStop(0.23, "#ffb23873");
  halo.addColorStop(1, "#f99a1900");
  ctx.fillStyle = halo;
  ctx.fillRect(-48, -48, 96, 96);
  ctx.fillStyle = "#fff6db";
  ctx.beginPath();
  if (star) {
    ctx.moveTo(0, -36);
    ctx.quadraticCurveTo(3, -3, 28, 0);
    ctx.quadraticCurveTo(3, 3, 0, 36);
    ctx.quadraticCurveTo(-3, 3, -28, 0);
    ctx.quadraticCurveTo(-3, -3, 0, -36);
  } else {
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
  }
  ctx.fill();
  return sprite;
}
