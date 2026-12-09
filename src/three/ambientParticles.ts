import * as THREE from "three";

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

export interface AmbientParticleUniforms {
  [uniform: string]: THREE.IUniform;
  uTime: { value: number };
  uOpacity: { value: number };
  uSizeScale: { value: number };
  uPointer: { value: THREE.Vector2 };
  uMouseReact: { value: number };
  uLightMode: { value: number };
}

export interface AmbientParticleField {
  mesh: THREE.Mesh;
  uniforms: AmbientParticleUniforms;
  setLightMode: (isLight: boolean) => void;
  dispose: () => void;
}

/**
 * Generates a high-resolution crisp 1024x1024 (4x4 wide-cell) JetBrains Mono glyph atlas
 * without mipmap blur so every floating code line and token renders razor-sharp.
 */
const ATLAS_FONT_FAMILY = '"JetBrains Mono", ui-monospace, monospace';
// 2x atlas (512x256 px per cell) keeps glyphs sharp on high-DPR screens and close-up particles
const ATLAS_SCALE = 2;

function drawGlyphAtlas(canvas: HTMLCanvasElement) {
  const width = canvas.width;
  const height = canvas.height;
  const cols = 4;
  const rows = 4;
  const cellW = width / cols;
  const cellH = height / rows;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < CODE_TOKENS.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = col * cellW + cellW * 0.5;
    const cy = row * cellH + cellH * 0.5;
    const token = CODE_TOKENS[i];

    const fontSize =
      (token.length > 10 ? 22 : token.length > 5 ? 30 : 38) * ATLAS_SCALE;
    ctx.font = `600 ${fontSize}px ${ATLAS_FONT_FAMILY}`;

    // Crisp razor-sharp text with subtle electric cyan core
    ctx.fillStyle = "#E0F2FE";
    ctx.fillText(token, cx, cy);
  }
}

function createCrispGlyphAtlas(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024 * ATLAS_SCALE;
  canvas.height = 512 * ATLAS_SCALE;
  drawGlyphAtlas(canvas);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  // Trilinear mipmaps: sharp at 1:1, no shimmering/aliasing when tokens are far and small
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  // The webfont is lazy-loaded, so the first draw may use a fallback face —
  // redraw the atlas once JetBrains Mono is actually available.
  if (typeof document !== "undefined" && document.fonts?.load) {
    document.fonts
      .load(`600 ${38 * ATLAS_SCALE}px ${ATLAS_FONT_FAMILY}`, "const 0xF90")
      .then((faces) => {
        if (faces.length === 0) return;
        drawGlyphAtlas(canvas);
        tex.needsUpdate = true;
      })
      .catch(() => {
        // Keep the fallback-font atlas
      });
  }

  return tex;
}

function createSeededRandom(seed = 5902026) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Dense, crisp, high-clarity instanced code-line & token background layer
 * (`const`, `async`, `=>`, `return`, `struct`, `0101`, `M5`, `git`, `0xF90`).
 * Runs smoothly at 60 FPS across all portfolio sections with opacity ~0.55 and mouse interaction.
 */
export function buildAmbientParticleField(
  particleCount = 1600,
  isMobile = false,
): AmbientParticleField {
  const rand = createSeededRandom(9055);
  const basePositions = new Float32Array(particleCount * 3);
  const seedAttr = new Float32Array(particleCount);
  const glyphAttr = new Float32Array(particleCount);
  const sizeAttr = new Float32Array(particleCount);

  // Match portrait phone frustum so particles stay inside the narrow screen instead of clipping off-sides
  const spreadX = isMobile ? 8.8 : 20.5;
  const spreadY = isMobile ? 14.5 : 12.2;

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    basePositions[i3] = (rand() - 0.5) * spreadX;
    basePositions[i3 + 1] = (rand() - 0.5) * spreadY;
    basePositions[i3 + 2] = -6.8 + rand() * 10.6;

    seedAttr[i] = rand();
    glyphAttr[i] = Math.floor(rand() * CODE_TOKENS.length);
    sizeAttr[i] = (isMobile ? 0.3 : 0.24) + rand() * 0.26;
  }

  // 2:1 aspect plane matches our 256x128 wide atlas cells so code strings never squash
  const baseQuad = new THREE.PlaneGeometry(2.0, 1.0);
  const instancedGeo = new THREE.InstancedBufferGeometry();
  instancedGeo.index = baseQuad.index;
  instancedGeo.setAttribute("position", baseQuad.getAttribute("position"));
  instancedGeo.setAttribute("uv", baseQuad.getAttribute("uv"));
  instancedGeo.instanceCount = particleCount;

  instancedGeo.setAttribute(
    "aBasePos",
    new THREE.InstancedBufferAttribute(basePositions, 3),
  );
  instancedGeo.setAttribute(
    "aSeed",
    new THREE.InstancedBufferAttribute(seedAttr, 1),
  );
  instancedGeo.setAttribute(
    "aGlyph",
    new THREE.InstancedBufferAttribute(glyphAttr, 1),
  );
  instancedGeo.setAttribute(
    "aSize",
    new THREE.InstancedBufferAttribute(sizeAttr, 1),
  );
  baseQuad.dispose();

  const atlasTex = createCrispGlyphAtlas();

  const uniforms: AmbientParticleUniforms & {
    uAtlas: { value: THREE.CanvasTexture };
  } = {
    uTime: { value: 0 },
    uOpacity: { value: 0.56 }, // Clearly visible 0.45 - 0.65 range on desktop
    uSizeScale: { value: 1.0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uMouseReact: { value: 1.0 },
    uLightMode: { value: 0.0 },
    uAtlas: { value: atlasTex },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aBasePos;
      attribute float aSeed;
      attribute float aGlyph;
      attribute float aSize;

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

        // Smooth continuous atmospheric drift
        vec3 pos = aBasePos;
        pos.x += sin(uTime * (0.28 + h1 * 0.34) + h2 * 19.0) * 0.52;
        pos.y += cos(uTime * (0.24 + h2 * 0.28) + h3 * 13.0) * 0.42;
        pos.z += sin(uTime * (0.18 + h3 * 0.22) + h1 * 27.0) * 0.35;

        // Responsive 3D cursor parallax & gentle radial repulsion
        if (uMouseReact > 0.001) {
          vec3 cursorWorld = vec3(uPointer.x * 5.2, uPointer.y * 2.9, 1.4);
          vec3 delta = pos - cursorWorld;
          float dist = length(delta);
          float push = smoothstep(3.6, 0.35, dist) * 1.15 * uMouseReact;
          pos += normalize(delta + vec3(0.0001)) * push;
          pos.x -= uPointer.x * 0.45 * uMouseReact;
          pos.y -= uPointer.y * 0.26 * uMouseReact;
        }

        // Camera-facing crisp billboard quad scaled responsively for mobile vs desktop
        vec4 mvCenter = modelViewMatrix * vec4(pos, 1.0);
        mvCenter.xy += position.xy * (aSize * uSizeScale);

        // 4x4 glyph atlas cell UV
        float col = mod(aGlyph, 4.0);
        float row = floor(aGlyph / 4.0);
        vUv = (uv + vec2(col, 3.0 - row)) / 4.0;

        // Gentle depth attenuation keeping near/mid-field crisp and bright
        float viewDist = -mvCenter.z;
        float depthFade = smoothstep(18.0, 4.5, viewDist) * smoothstep(0.6, 1.9, viewDist);
        float twinkle = 0.84 + 0.16 * sin(uTime * 1.6 + h1 * 37.0);

        vAlpha = depthFade * twinkle;
        vAccent = h3;

        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uAtlas;
      uniform float uOpacity;
      uniform float uLightMode;

      varying vec2 vUv;
      varying float vAlpha;
      varying float vAccent;

      void main() {
        vec4 tex = texture2D(uAtlas, vUv);
        // Preserve sharp anti-aliased edges without hazy bloom washout
        float glyphAlpha = smoothstep(0.08, 0.85, tex.a);
        float modeOpacity = mix(uOpacity, 0.56, uLightMode);
        float alpha = clamp(glyphAlpha * vAlpha * modeOpacity, 0.0, 0.78);
        if (alpha < 0.02) discard;

        // Dark mode palette: glowing cyan & ice blue
        vec3 darkBlue = vec3(0.16, 0.58, 1.0);
        vec3 darkCyan = vec3(0.36, 0.82, 1.0);
        vec3 darkIce = vec3(0.75, 0.92, 1.0);
        vec3 darkTint = mix(darkBlue, darkCyan, vAccent);
        darkTint = mix(darkTint, darkIce, smoothstep(0.78, 1.0, vAccent) * 0.45) * tex.rgb;

        // Light mode palette (warm bone #EBE6DC): crisp editorial graphite/taupe + cobalt blue accent
        vec3 lightGraphite = vec3(0.27, 0.25, 0.23);
        vec3 lightTaupe = vec3(0.42, 0.39, 0.35);
        vec3 lightCobalt = vec3(0.0, 0.32, 0.65);
        vec3 lightTint = mix(lightGraphite, lightTaupe, vAccent);
        lightTint = mix(lightTint, lightCobalt, smoothstep(0.68, 1.0, vAccent) * 0.85);

        vec3 finalColor = mix(darkTint, lightTint, uLightMode);
        gl_FragColor = vec4(finalColor, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(instancedGeo, material);
  mesh.name = "ambientCodeParticles";
  mesh.frustumCulled = false;

  return {
    mesh,
    uniforms,
    setLightMode(isLight: boolean) {
      uniforms.uLightMode.value = isLight ? 1.0 : 0.0;
      const nextBlend = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
      if (material.blending !== nextBlend) {
        material.blending = nextBlend;
        material.needsUpdate = true;
      }
    },
    dispose() {
      instancedGeo.dispose();
      material.dispose();
      atlasTex.dispose();
    },
  };
}
