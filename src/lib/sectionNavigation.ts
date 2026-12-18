import type { MouseEvent as ReactMouseEvent } from "react";
import { createVortex, TURN_MS } from "./sectionVortex";

let cancelTurn: (() => void) | undefined;

// Browsers can send clicks on the transition snapshot to <html>. Only the
// fixed navigation keeps its exact screen coordinates throughout the spin.
function handleSnapshotClick(event: MouseEvent) {
  if (event.target !== document.documentElement || event.defaultPrevented || !event.detail) return;
  for (const control of document.querySelectorAll<HTMLElement>("nav button, nav a")) {
    const { left, right, top, bottom } = control.getBoundingClientRect();
    if (event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom) continue;
    cancelTurn?.();
    control.click();
    return;
  }
}

export function navigateSection(hash: string, link = false) {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;

  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Nested project links need layout coordinates, independent of the section's tilt.
  let top = -parseFloat(getComputedStyle(target).scrollMarginTop);
  for (let el: Element | null = target; el instanceof HTMLElement; el = el.offsetParent) {
    top += el.offsetTop;
  }
  const distance = top - window.scrollY;

  const jump = () => {
    if (link && location.hash !== hash) history.pushState(null, "", hash);
    if (!link && location.hash && location.hash !== hash) {
      // Don't leave a previous project deep link pointing at the wrong section.
      history.replaceState(null, "", hash === "#home" ? location.pathname + location.search : hash);
    }
    window.scrollTo({ top, behavior: "instant" });
    if (link) target.focus({ preventScroll: true });
  };

  cancelTurn?.();
  if (reduced || Math.abs(distance) < 48) {
    jump();
    return;
  }

  const direction = distance > 0 ? 1 : -1;
  const vortex = createVortex(direction);
  if (!document.startViewTransition) {
    jump();
    const panel = target.querySelector(".section-body") ?? target;
    // Without snapshots, play just the second half from the vanishing point.
    const arrival = panel.animate([
      {
        transform: `perspective(110vmax) translateZ(-68vmax) rotateZ(${-105 * direction}deg) rotateY(${-55 * direction}deg) scale(.5)`,
        transformOrigin: "50% min(40vh, 50%)",
        opacity: 0,
      },
      { transform: "none", opacity: 1 },
    ], { duration: TURN_MS / 2, easing: "cubic-bezier(.2,.7,.2,1)" });
    if (vortex) {
      document.body.append(vortex.canvas);
      vortex.play(0.5);
    }
    cancelTurn = () => {
      vortex?.stop();
      arrival.cancel();
      cancelTurn = undefined;
    };
    arrival.onfinish = () => { cancelTurn = undefined; };
    return;
  }

  root.dataset.turn = direction > 0 ? "forward" : "back";
  root.style.setProperty("--turn-duration", `${TURN_MS}ms`);
  const turn = document.startViewTransition(() => {
    if (cancelTurn !== cancel) return;
    jump();
    if (vortex) document.body.append(vortex.canvas);
  });
  const cancel = () => {
    turn.skipTransition();
    cleanup();
  };
  const cleanup = () => {
    vortex?.stop();
    if (cancelTurn === cancel) {
      document.removeEventListener("click", handleSnapshotClick);
      delete root.dataset.turn;
      root.style.removeProperty("--turn-duration");
      cancelTurn = undefined;
    }
  };
  cancelTurn = cancel;
  document.addEventListener("click", handleSnapshotClick);
  // A browser can skip the animation but still run the navigation callback.
  turn.ready.then(() => vortex?.play(), () => vortex?.stop());
  turn.finished.then(cleanup, cleanup);
}

export function followSectionLink(event: ReactMouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
  event.preventDefault();
  navigateSection(event.currentTarget.hash, true);
}
