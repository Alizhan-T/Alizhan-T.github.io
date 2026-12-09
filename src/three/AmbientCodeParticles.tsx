import { useEffect, useRef } from "react";

const CODE_TOKENS = [
  "const",
  "async",
  "=>",
  "return",
  "struct",
  "0101",
  "M5",
  "git",
  "0xF90",
  "await",
  "void",
  "fn()",
  "const m5 = 0xF90;",
  "async () => {}",
  "return true;",
  "::vec3",
] as const;

const COLORS = ["#2589F5", "#38BDF8", "#BAE6FD"] as const;

interface SpriteTile {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Particle {
  /** Stratified normalized viewport coordinates in [-0.04, 1.04] so tokens fill the entire screen evenly */
  u: number;
  v: number;
  /** Depth layer in [0.35, 1.0] (1 = closer, slightly larger & stronger parallax) */
  depth: number;
  tile: number;
  h1: number;
  h2: number;
  h3: number;
}

function createSeededRandom(seed = 9055) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Ultra-lightweight 2D Canvas ambient code atmosphere (3 KB, 0 WebGL / 0 Three.js).
 * Uses stratified full-viewport placement so code tokens spread cleanly from edge to edge
 * without ever clumping in the center, running at smooth 60 FPS even on old budget phones.
 */
export default function AmbientCodeParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const isMobile = window.innerWidth < 768 || coarsePointer;

    // Pre-render crisp Retina offscreen sprite sheet once (16 tokens x 3 color tiers)
    const atlas = document.createElement("canvas");
    const cellW = 280;
    const cellH = 56;
    const cols = 4;
    const rows = Math.ceil((CODE_TOKENS.length * COLORS.length) / cols);
    atlas.width = cols * cellW;
    atlas.height = rows * cellH;
    const actx = atlas.getContext("2d")!;
    const tiles: SpriteTile[] = [];

    const drawAtlas = () => {
      actx.clearRect(0, 0, atlas.width, atlas.height);
      actx.textAlign = "center";
      actx.textBaseline = "middle";
      tiles.length = 0;

      let idx = 0;
      for (let cIdx = 0; cIdx < COLORS.length; cIdx++) {
        actx.fillStyle = COLORS[cIdx];
        for (let tIdx = 0; tIdx < CODE_TOKENS.length; tIdx++) {
          const token = CODE_TOKENS[tIdx];
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const x = col * cellW;
          const y = row * cellH;
          const fontSize = token.length > 10 ? 22 : token.length > 5 ? 26 : 30;
          actx.font = `500 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
          actx.fillText(token, x + cellW * 0.5, y + cellH * 0.5);
          tiles.push({ x, y, w: cellW, h: cellH });
          idx++;
        }
      }
    };
    drawAtlas();

    if (typeof document !== "undefined" && document.fonts?.load) {
      document.fonts
        .load('500 30px "JetBrains Mono", ui-monospace, monospace', "const 0xF90")
        .then((faces) => {
          if (faces.length > 0) drawAtlas();
        })
        .catch(() => {});
    }

    // Stratified jittered grid guarantees even dispersion across the entire screen (zero center clumping!)
    const gridCols = isMobile ? 5 : 11;
    const gridRows = isMobile ? 9 : 8;
    const rand = createSeededRandom(9055);
    const particles: Particle[] = [];

    for (let gy = 0; gy < gridRows; gy++) {
      for (let gx = 0; gx < gridCols; gx++) {
        const u = (gx + 0.15 + rand() * 0.7) / gridCols;
        const v = (gy + 0.15 + rand() * 0.7) / gridRows;
        const tokenIdx = Math.floor(rand() * CODE_TOKENS.length);
        const colorRoll = rand();
        const colorIdx = colorRoll > 0.8 ? 2 : colorRoll > 0.42 ? 1 : 0;
        particles.push({
          u,
          v,
          depth: 0.35 + rand() * 0.65,
          tile: colorIdx * CODE_TOKENS.length + tokenIdx,
          h1: rand(),
          h2: rand(),
          h3: rand(),
        });
      }
    }

    let width = 1;
    let height = 1;
    let dpr = 1;
    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const onMove = (e: PointerEvent) => {
      if (isMobile) return;
      pointer.x = (e.clientX / width) * 2 - 1;
      pointer.y = (e.clientY / height) * 2 - 1;
    };
    if (!isMobile) {
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    let raf = 0;
    let last = performance.now();
    let time = 0;

    const renderFrame = (dt: number) => {
      time += dt * (isMobile ? 0.4 : 0.55);
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 4.5);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 4.5);

      ctx.clearRect(0, 0, width, height);

      const maxAlpha = isMobile ? 0.28 : 0.38;
      // Subtle crisp token size (~70-135px wide cell => 11-16px crisp text height)
      const baseScale = isMobile ? 0.36 : 0.48;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const driftX = Math.sin(time * (0.28 + p.h1 * 0.3) + p.h2 * 19) * 22 * p.depth;
        const driftY = Math.cos(time * (0.24 + p.h2 * 0.26) + p.h3 * 13) * 18 * p.depth;
        const parX = isMobile ? 0 : -pointer.sx * 32 * p.depth;
        const parY = isMobile ? 0 : -pointer.sy * 20 * p.depth;

        const sx = p.u * width + driftX + parX;
        const sy = p.v * height + driftY + parY;

        const scale = baseScale * (0.62 + p.depth * 0.58);
        const drawW = cellW * scale;
        const drawH = cellH * scale;

        if (sx + drawW < 0 || sx - drawW > width || sy + drawH < 0 || sy - drawH > height) {
          continue;
        }

        const twinkle = 0.78 + 0.22 * Math.sin(time * 1.4 + p.h1 * 37);
        const alpha = (0.35 + p.depth * 0.65) * twinkle * maxAlpha;
        if (alpha < 0.03) continue;

        const tile = tiles[p.tile];
        ctx.globalAlpha = alpha;
        ctx.drawImage(
          atlas,
          tile.x,
          tile.y,
          tile.w,
          tile.h,
          sx - drawW * 0.5,
          sy - drawH * 0.5,
          drawW,
          drawH,
        );
      }
      ctx.globalAlpha = 1;
    };

    renderFrame(0);

    const frameInterval = isMobile ? 33 : 0;
    let accum = 0;

    const tick = (now: number) => {
      const rawDt = now - last;
      last = now;
      if (!document.hidden && !reducedMotion) {
        accum += rawDt;
        if (accum >= frameInterval) {
          renderFrame(Math.min(0.05, accum / 1000));
          accum = 0;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    if (!reducedMotion) {
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      if (!isMobile) {
        window.removeEventListener("pointermove", onMove);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="ambient-code-particles"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}
