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

const COLORS = ["#2B95FF", "#5CD2FF", "#BFE8FF"] as const;

interface SpriteTile {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  seed: number;
  tile: number;
  scale: number;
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
 * Ultra-lightweight 2D Canvas 3D-projected code atmosphere (0 WebGL, 0 Three.js overhead).
 * Pre-renders crisp JetBrains Mono token sprites onto a single offscreen atlas once,
 * then blits with drawImage() for rock-solid 60 FPS even on old budget smartphones.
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

    // Build a single offscreen sprite sheet of tinted code tokens (16 tokens x 3 color tiers)
    const atlas = document.createElement("canvas");
    const cellW = 192;
    const cellH = 44;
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
          const fontSize = token.length > 10 ? 15 : token.length > 5 ? 19 : 22;
          actx.font = `600 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
          actx.fillText(token, x + cellW * 0.5, y + cellH * 0.5);
          tiles.push({ x, y, w: cellW, h: cellH });
          idx++;
        }
      }
    };
    drawAtlas();

    if (typeof document !== "undefined" && document.fonts?.load) {
      document.fonts
        .load('600 22px "JetBrains Mono", ui-monospace, monospace', "const 0xF90")
        .then((faces) => {
          if (faces.length > 0) drawAtlas();
        })
        .catch(() => {});
    }

    // Generate deterministic 3D volumetric particles (48 on mobile, 110 on desktop)
    const count = isMobile ? 48 : 110;
    const rand = createSeededRandom(9055);
    const particles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const tokenIdx = Math.floor(rand() * CODE_TOKENS.length);
      const colorRoll = rand();
      const colorIdx = colorRoll > 0.78 ? 2 : colorRoll > 0.4 ? 1 : 0;
      particles.push({
        x: (rand() - 0.5) * 14,
        y: (rand() - 0.5) * 9,
        z: 1.8 + rand() * 8.5,
        seed: rand(),
        tile: colorIdx * CODE_TOKENS.length + tokenIdx,
        scale: 0.72 + rand() * 0.65,
        h1: rand(),
        h2: rand(),
        h3: rand(),
      });
    }

    let width = 1;
    let height = 1;
    let dpr = 1;
    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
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
      time += dt * (isMobile ? 0.42 : 0.55);
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 4.5);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 4.5);

      ctx.clearRect(0, 0, width, height);

      const focal = Math.min(width, height) * (isMobile ? 0.68 : 0.74);
      const halfW = width * 0.5;
      const halfH = height * 0.5;
      const baseAlpha = isMobile ? 0.42 : 0.54;
      const sizeMult = isMobile ? 0.54 : 0.72;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const px =
          p.x +
          Math.sin(time * (0.28 + p.h1 * 0.32) + p.h2 * 19) * 0.48 -
          pointer.sx * 0.45;
        const py =
          p.y +
          Math.cos(time * (0.24 + p.h2 * 0.28) + p.h3 * 13) * 0.36 -
          pointer.sy * 0.28;
        const pz = p.z + Math.sin(time * (0.18 + p.h3 * 0.22) + p.h1 * 27) * 0.3;

        if (pz < 0.8) continue;
        const persp = focal / pz;
        const sx = halfW + px * persp * 0.17;
        const sy = halfH + py * persp * 0.17;

        const drawW = (cellW * p.scale * sizeMult * 4.2) / pz;
        const drawH = (cellH * p.scale * sizeMult * 4.2) / pz;
        if (sx + drawW < 0 || sx - drawW > width || sy + drawH < 0 || sy - drawH > height) {
          continue;
        }

        const depthFade = Math.min(1, Math.max(0, (11.2 - pz) / 6.5)) * Math.min(1, (pz - 0.8) / 1.4);
        const twinkle = 0.84 + 0.16 * Math.sin(time * 1.5 + p.h1 * 37);
        const alpha = depthFade * twinkle * baseAlpha;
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

    // On mobile, 30 FPS ambient drift looks identical to 60 FPS and cuts battery/CPU usage in half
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
