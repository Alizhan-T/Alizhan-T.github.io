import { useEffect, useMemo, useRef, useState } from "react";
import { detectSoftwareGl } from "./glCaps";
import { useTheme } from "../theme/ThemeContext";

const CODE_TOKENS = [
  "const",
  "async",
  "=>",
  "return",
  "struct",
  "0101",
  "swift",
  "git",
  "type",
  "await",
  "void",
  "fn()",
  "const app = init();",
  "async () => {}",
  "return true;",
  "::vec3",
] as const;

const ATLAS_FONT_FAMILY = '"JetBrains Mono", ui-monospace, monospace';

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 aPos;
  attribute vec2 aUv;
  attribute vec3 aBasePos;
  attribute float aSeed;
  attribute float aGlyph;
  attribute float aSize;

  uniform mat4 uModelView;
  uniform mat4 uProjection;
  uniform float uTime;
  uniform float uSizeScale;
  uniform vec2 uPointer;
  uniform float uMouseReact;

  varying vec2 vUv;
  varying float vAlpha;
  varying float vAccent;

  void main() {
    float h1 = fract(sin(aSeed * 127.1 + 1.3) * 43758.5453);
    float h2 = fract(sin(aSeed * 311.7 + 5.7) * 43758.5453);
    float h3 = fract(sin(aSeed * 74.7 + 11.1) * 43758.5453);

    vec3 pos = aBasePos;
    pos.x += sin(uTime * (0.28 + h1 * 0.34) + h2 * 19.0) * 0.52;
    pos.y += cos(uTime * (0.24 + h2 * 0.28) + h3 * 13.0) * 0.42;
    pos.z += sin(uTime * (0.18 + h3 * 0.22) + h1 * 27.0) * 0.35;

    if (uMouseReact > 0.001) {
      vec3 cursorWorld = vec3(uPointer.x * 5.2, uPointer.y * 2.9, 1.4);
      vec3 delta = pos - cursorWorld;
      float dist = length(delta);
      float push = smoothstep(3.6, 0.35, dist) * 1.15 * uMouseReact;
      pos += normalize(delta + vec3(0.0001)) * push;
      pos.x -= uPointer.x * 0.45 * uMouseReact;
      pos.y -= uPointer.y * 0.26 * uMouseReact;
    }

    vec4 mvCenter = uModelView * vec4(pos, 1.0);
    mvCenter.xy += aPos * (aSize * uSizeScale);

    float col = mod(aGlyph, 4.0);
    float row = floor(aGlyph / 4.0);
    vUv = (aUv + vec2(col, 3.0 - row)) / 4.0;

    float viewDist = -mvCenter.z;
    float depthFade = smoothstep(18.0, 4.5, viewDist) * smoothstep(0.6, 1.9, viewDist);
    float twinkle = 0.84 + 0.16 * sin(uTime * 1.6 + h1 * 37.0);

    vAlpha = depthFade * twinkle;
    vAccent = h3;

    gl_Position = uProjection * mvCenter;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  uniform sampler2D uAtlas;
  uniform float uOpacity;
  uniform float uLightMode;

  varying vec2 vUv;
  varying float vAlpha;
  varying float vAccent;

  void main() {
    vec4 tex = texture2D(uAtlas, vUv);
    float glyphAlpha = smoothstep(0.08, 0.85, tex.a);
    float modeOpacity = mix(uOpacity, 0.56, uLightMode);
    float alpha = clamp(glyphAlpha * vAlpha * modeOpacity, 0.0, 0.78);
    if (alpha < 0.02) discard;

    vec3 darkBlue = vec3(0.16, 0.58, 1.0);
    vec3 darkCyan = vec3(0.36, 0.82, 1.0);
    vec3 darkIce = vec3(0.75, 0.92, 1.0);
    vec3 darkTint = mix(darkBlue, darkCyan, vAccent);
    darkTint = mix(darkTint, darkIce, smoothstep(0.78, 1.0, vAccent) * 0.45) * tex.rgb;

    vec3 lightGraphite = vec3(0.27, 0.25, 0.23);
    vec3 lightTaupe = vec3(0.42, 0.39, 0.35);
    vec3 lightCobalt = vec3(0.0, 0.32, 0.65);
    vec3 lightTint = mix(lightGraphite, lightTaupe, vAccent);
    lightTint = mix(lightTint, lightCobalt, smoothstep(0.68, 1.0, vAccent) * 0.85);

    vec3 finalColor = mix(darkTint, lightTint, uLightMode);
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

function createSeededRandom(seed = 9055) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function setPerspective(out: Float32Array, fovDeg: number, aspect: number, near: number, far: number) {
  const f = 1.0 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / Math.max(0.01, aspect);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
}

function setLookAt(
  out: Float32Array,
  ex: number,
  ey: number,
  ez: number,
  tx: number,
  ty: number,
  tz: number,
) {
  let zx = ex - tx;
  let zy = ey - ty;
  let zz = ez - tz;
  const zLen = Math.hypot(zx, zy, zz) || 1;
  zx /= zLen;
  zy /= zLen;
  zz /= zLen;

  // up = (0, 1, 0), x = normalize(cross(up, z))
  let xx = zz;
  let xy = 0;
  let xz = -zx;
  const xLen = Math.hypot(xx, xy, xz) || 1;
  xx /= xLen;
  xz /= xLen;

  // y = cross(z, x)
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  out[0] = xx;
  out[1] = yx;
  out[2] = zx;
  out[3] = 0;
  out[4] = xy;
  out[5] = yy;
  out[6] = zy;
  out[7] = 0;
  out[8] = xz;
  out[9] = yz;
  out[10] = zz;
  out[11] = 0;
  out[12] = -(xx * ex + xy * ey + xz * ez);
  out[13] = -(yx * ex + yy * ey + yz * ez);
  out[14] = -(zx * ex + zy * ey + zz * ez);
  out[15] = 1;
}

function drawGlyphAtlas(canvas: HTMLCanvasElement, scale: number) {
  const width = canvas.width;
  const height = canvas.height;
  const cols = 4;
  const rows = 4;
  const cellW = width / cols;
  const cellH = height / rows;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < CODE_TOKENS.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = col * cellW + cellW * 0.5;
    const cy = row * cellH + cellH * 0.5;
    const token = CODE_TOKENS[i];
    const fontSize = (token.length > 10 ? 22 : token.length > 5 ? 30 : 38) * scale;
    ctx.font = `600 ${fontSize}px ${ATLAS_FONT_FAMILY}`;
    ctx.fillStyle = "#E0F2FE";
    ctx.fillText(token, cx, cy);
  }
}

function compileShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function AmbientCodeParticles() {
  const { theme } = useTheme();
  const isLightRef = useRef(theme === "light");
  isLightRef.current = theme === "light";

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const isSoftwareGl = useMemo(() => detectSoftwareGl(), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctxOpts: WebGLContextAttributes = {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    };

    const gl2 = canvas.getContext("webgl2", ctxOpts) as WebGL2RenderingContext | null;
    const gl1 = gl2 ? null : (canvas.getContext("webgl", ctxOpts) as WebGLRenderingContext | null);
    const gl = gl2 ?? gl1;
    if (!gl) return;

    const extInstanced = gl2 ? null : gl.getExtension("ANGLE_instanced_arrays");
    if (!gl2 && !extInstanced) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);

    const isMobileInit = window.innerWidth < 768;
    const particleCount = isMobileInit ? 620 : 1250;
    const atlasScale = isMobileInit ? 1 : 2;

    // Generate deterministic 3D code particle cloud
    const rand = createSeededRandom(9055);
    const basePositions = new Float32Array(particleCount * 3);
    const seedAttr = new Float32Array(particleCount);
    const glyphAttr = new Float32Array(particleCount);
    const sizeAttr = new Float32Array(particleCount);

    const spreadX = isMobileInit ? 8.8 : 20.5;
    const spreadY = isMobileInit ? 14.5 : 12.2;
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      basePositions[i3] = (rand() - 0.5) * spreadX;
      basePositions[i3 + 1] = (rand() - 0.5) * spreadY;
      basePositions[i3 + 2] = -6.8 + rand() * 10.6;
      seedAttr[i] = rand();
      glyphAttr[i] = Math.floor(rand() * CODE_TOKENS.length);
      sizeAttr[i] = (isMobileInit ? 0.3 : 0.24) + rand() * 0.26;
    }

    // 2:1 billboard quad matching 4x4 wide atlas cells
    const quadVerts = new Float32Array([
      -1.0, -0.5, 0.0, 0.0,
      1.0, -0.5, 1.0, 0.0,
      -1.0, 0.5, 0.0, 1.0,
      1.0, 0.5, 1.0, 1.0,
    ]);
    const quadIndices = new Uint16Array([0, 1, 2, 2, 1, 3]);

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, quadIndices, gl.STATIC_DRAW);

    const locPos = gl.getAttribLocation(program, "aPos");
    const locUv = gl.getAttribLocation(program, "aUv");
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(locUv);
    gl.vertexAttribPointer(locUv, 2, gl.FLOAT, false, 16, 8);

    const setDivisor = (loc: number, d: number) => {
      if (gl2) gl2.vertexAttribDivisor(loc, d);
      else extInstanced!.vertexAttribDivisorANGLE(loc, d);
    };

    const bindInstanced = (name: string, data: Float32Array, size: number) => {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      setDivisor(loc, 1);
      return buf;
    };

    const bufBasePos = bindInstanced("aBasePos", basePositions, 3);
    const bufSeed = bindInstanced("aSeed", seedAttr, 1);
    const bufGlyph = bindInstanced("aGlyph", glyphAttr, 1);
    const bufSize = bindInstanced("aSize", sizeAttr, 1);

    // Glyph atlas texture
    const atlasCanvas = document.createElement("canvas");
    atlasCanvas.width = 1024 * atlasScale;
    atlasCanvas.height = 512 * atlasScale;
    drawGlyphAtlas(atlasCanvas, atlasScale);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uploadAtlas = () => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    };
    uploadAtlas();

    let disposed = false;
    if (document.fonts?.load) {
      document.fonts
        .load(`600 ${38 * atlasScale}px ${ATLAS_FONT_FAMILY}`, "const 0xF90")
        .then((faces) => {
          if (disposed || faces.length === 0) return;
          drawGlyphAtlas(atlasCanvas, atlasScale);
          uploadAtlas();
        })
        .catch(() => {});
    }

    const uModelView = gl.getUniformLocation(program, "uModelView");
    const uProjection = gl.getUniformLocation(program, "uProjection");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uSizeScale = gl.getUniformLocation(program, "uSizeScale");
    const uPointer = gl.getUniformLocation(program, "uPointer");
    const uMouseReact = gl.getUniformLocation(program, "uMouseReact");
    const uOpacity = gl.getUniformLocation(program, "uOpacity");
    const uLightMode = gl.getUniformLocation(program, "uLightMode");
    const uAtlas = gl.getUniformLocation(program, "uAtlas");

    gl.uniform1i(uAtlas, 0);
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);

    const projMat = new Float32Array(16);
    const viewMat = new Float32Array(16);

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    const resize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      const isMob = viewW < 768;
      const maxDpr = isSoftwareGl ? 1 : isMob ? 1.35 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(1, Math.round(viewW * dpr));
      canvas.height = Math.max(1, Math.round(viewH * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      setPerspective(projMat, 48, viewW / Math.max(1, viewH), 0.1, 45);
      gl.uniformMatrix4fv(uProjection, false, projMat);
    };
    resize();

    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    const cam = { x: 0, y: 0, z: isMobileInit ? 7.6 : 7.2 };
    let timeAccum = 0;
    let lastTs = performance.now();
    let rafId = 0;
    let timerId = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / Math.max(1, viewW)) * 2 - 1;
      pointer.y = -(e.clientY / Math.max(1, viewH)) * 2 + 1;
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const isMob = viewW < 768;
      const isLight = isLightRef.current;

      timeAccum += dt * (isMob ? 0.36 : 0.48);
      pointer.smoothX = damp(pointer.smoothX, pointer.x, 4.5, dt);
      pointer.smoothY = damp(pointer.smoothY, pointer.y, 4.5, dt);

      const px = pointer.smoothX * (isMob ? 0.15 : 0.5);
      const py = pointer.smoothY * (isMob ? 0.1 : 0.28);
      const targetZ = isMob ? 7.6 : 7.2;
      cam.x = damp(cam.x, px, 3.5, dt);
      cam.y = damp(cam.y, py, 3.5, dt);
      cam.z = isSoftwareGl ? targetZ : damp(cam.z, targetZ, 4.5, dt);

      setLookAt(viewMat, cam.x, cam.y, cam.z, 0, 0, -2.0);

      if (isLight) {
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniformMatrix4fv(uModelView, false, viewMat);
      gl.uniform1f(uTime, timeAccum);
      gl.uniform1f(uSizeScale, isMob ? 0.86 : 1.0);
      gl.uniform1f(uOpacity, isMob ? 0.68 : 0.62);
      gl.uniform1f(uMouseReact, isMob ? 0.25 : 1.0);
      gl.uniform2f(uPointer, pointer.smoothX, pointer.smoothY);
      gl.uniform1f(uLightMode, isLight ? 1.0 : 0.0);

      if (gl2) {
        gl2.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, particleCount);
      } else {
        extInstanced!.drawElementsInstancedANGLE(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, particleCount);
      }
    };

    const schedule = () => {
      if (disposed || document.hidden) return;
      if (isSoftwareGl) {
        timerId = window.setTimeout(() => {
          if (disposed || document.hidden) return;
          drawFrame(performance.now());
          schedule();
        }, 150);
      } else {
        rafId = window.requestAnimationFrame((ts) => {
          if (disposed || document.hidden) return;
          drawFrame(ts);
          schedule();
        });
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(timerId);
      } else {
        lastTs = performance.now();
        drawFrame(lastTs);
        schedule();
      }
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    drawFrame(lastTs);
    schedule();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      gl.deleteBuffer(quadBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteBuffer(bufBasePos);
      gl.deleteBuffer(bufSeed);
      gl.deleteBuffer(bufGlyph);
      gl.deleteBuffer(bufSize);
      gl.deleteTexture(tex);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, [isSoftwareGl]);

  if (contextLost) return null;

  return (
    <div
      data-testid="ambient-code-particles"
      className="pointer-events-none fixed inset-0 z-[1]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
