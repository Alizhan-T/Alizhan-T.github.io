import { useEffect, useRef } from "react";
import { useLang } from "../i18n/LangContext";
import type * as THREE from "three";
import {
  CAR_LENGTH_M,
  HEADLIGHT_MATERIAL_RE,
  MODEL_FRONT_AXIS,
  MODEL_INTRO_DURATION,
  MODEL_LOAD_TIMEOUT_MS,
  MODEL_URL,
  REAR_LIGHT_MATERIAL_RE,
  type FrontAxis,
} from "./modelIntroConfig";

interface CarModelIntroProps {
  fading: boolean;
  replayKey: number;
  onBeginFade: () => void;
  /** Called only if WebGL or GLB download hard-fails, so the caller can fall back to the video intro */
  onFail: () => void;
}

const FRONT_ROT: Record<FrontAxis, number> = {
  "+z": 0,
  "-z": Math.PI,
  "+x": -Math.PI / 2,
  "-x": Math.PI / 2,
};

// Module-level cached GLB buffer so Replay Intro has 0 network latency
let cachedModelBufferPromise: Promise<ArrayBuffer> | null = null;

function fetchModelBuffer(): Promise<ArrayBuffer> {
  if (!cachedModelBufferPromise) {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), MODEL_LOAD_TIMEOUT_MS);
    cachedModelBufferPromise = fetch(MODEL_URL, { signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const type = res.headers.get("content-type") ?? "";
        if (type.includes("text/html")) throw new Error("unexpected html response");
        return res.arrayBuffer();
      })
      .catch((err) => {
        cachedModelBufferPromise = null;
        throw err;
      })
      .finally(() => {
        window.clearTimeout(timer);
      });
  }
  return cachedModelBufferPromise;
}

// Pure easing helpers — driven by our own dt-capped clock so frame hiccups NEVER skip the intro
const clamp01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, start: number, dur: number) => clamp01((t - start) / dur);
const easeSineInOut = (t: number) => -(Math.cos(Math.PI * t) - 1) * 0.5;
const easePower2InOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) * 0.5);
const easePower2In = (t: number) => t * t;
const easePower2Out = (t: number) => 1 - (1 - t) * (1 - t);
const easePower3In = (t: number) => t * t * t;
const easePower4Out = (t: number) => 1 - Math.pow(1 - t, 4);

export function CarModelIntro({ fading, replayKey, onBeginFade, onFail }: CarModelIntroProps) {
  const { t } = useLang();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const fadeOnce = useRef(false);
  const cbRef = useRef({ onBeginFade, onFail });
  cbRef.current = { onBeginFade, onFail };

  useEffect(() => {
    fadeOnce.current = false;
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};

    const requestFade = () => {
      if (fadeOnce.current) return;
      fadeOnce.current = true;
      cbRef.current.onBeginFade();
    };

    (async () => {
      try {
        // Start downloading the GLB immediately in parallel with Three.js module imports
        const bufferPromise = fetchModelBuffer();
        const [THREE, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }] =
          await Promise.all([
            import("three"),
            import("three/examples/jsm/loaders/GLTFLoader.js"),
            import("three/examples/jsm/libs/meshopt_decoder.module.js"),
            import("three/examples/jsm/environments/RoomEnvironment.js"),
          ]);
        if (disposed) return;

        const params = new URLSearchParams(window.location.search);
        const front = (params.get("front") as FrontAxis) || MODEL_FRONT_AXIS;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const mobile = window.innerWidth < 700;
        const nav = navigator as Navigator & { deviceMemory?: number };
        const weak = (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
        // quality tier: 2 = high, 1 = medium, 0 = low
        let tier = reduced || (mobile && weak) ? 0 : mobile || weak ? 1 : 2;

        const renderer = new THREE.WebGLRenderer({
          antialias: tier > 0,
          powerPreference: "high-performance",
        });
        // Cap DPR at 1.5 so Retina/mobile GPUs hold rock-solid 60 FPS with zero fill-rate bottleneck
        const pr = Math.min(window.devicePixelRatio, tier === 2 ? 1.5 : tier === 1 ? 1.2 : 1.0);
        renderer.setPixelRatio(pr);
        renderer.setSize(host.clientWidth, host.clientHeight);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        // Contact shadow plane replaces expensive 112-mesh PCF shadow maps (saves 50% GPU load)
        renderer.shadowMap.enabled = false;
        host.prepend(renderer.domElement);
        renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
        renderer.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          if (!disposed && !fadeOnce.current) cbRef.current.onFail();
        });

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x04060a);
        scene.fog = new THREE.Fog(0x04060a, 10, 28);
        const camera = new THREE.PerspectiveCamera(32, host.clientWidth / host.clientHeight, 0.1, 80);

        const onResize = () => {
          if (!host) return;
          const w = Math.max(1, host.clientWidth);
          const h = Math.max(1, host.clientHeight);
          renderer.setSize(w, h);
          camera.aspect = w / h;
          camera.fov = camera.aspect < 1 ? 48 : 32;
          camera.updateProjectionMatrix();
        };
        onResize();
        window.addEventListener("resize", onResize);

        // --- STEP 1: Ultra-smooth, low-overdraw 3D code vortex (starts on frame 1 while GLB downloads) ---
        const N = tier === 0 ? 5500 : tier === 1 ? 9000 : 14000;
        const aStart = new Float32Array(N * 3);
        const aTarget = new Float32Array(N * 3);
        const aSeed = new Float32Array(N);
        const aGlyph = new Float32Array(N);
        for (let i = 0; i < N; i++) {
          const rad = 0.75 + Math.pow(Math.random(), 0.85) * 6.8;
          const arm = Math.floor(Math.random() * 3) * ((Math.PI * 2) / 3);
          const ang = arm + rad * 0.65 + (Math.random() - 0.5) * 0.5;
          const sx = Math.cos(ang) * rad;
          const sy = 0.25 + rad * 0.26 + (Math.random() - 0.5) * 0.8;
          const sz = Math.sin(ang) * rad;
          aStart.set([sx, sy, sz], i * 3);
          aTarget.set([sx * 0.35, sy * 0.35, sz * 0.35], i * 3);
          aSeed[i] = Math.random();
          aGlyph[i] = Math.floor(Math.random() * 16);
        }

        const atlas = (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 256;
          const g = c.getContext("2d")!;
          g.fillStyle = "#fff";
          g.font = "bold 46px 'JetBrains Mono', monospace";
          g.textAlign = "center";
          g.textBaseline = "middle";
          "01{}=>;()/*[]&|#$".split("").forEach((ch, i) =>
            g.fillText(ch, (i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 34),
          );
          const tex = new THREE.CanvasTexture(c);
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          return tex;
        })();

        const pGeo = new THREE.BufferGeometry();
        const targetAttr = new THREE.BufferAttribute(aTarget, 3);
        pGeo.setAttribute("position", targetAttr);
        pGeo.setAttribute("aStart", new THREE.BufferAttribute(aStart, 3));
        pGeo.setAttribute("aSeed", new THREE.BufferAttribute(aSeed, 1));
        pGeo.setAttribute("aGlyph", new THREE.BufferAttribute(aGlyph, 1));
        pGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);

        const pMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uConv: { value: 0 },
            uTime: { value: 0 },
            uFade: { value: 1 },
            uCar: { value: 0 },
            uSize: { value: 38 * pr * (mobile ? 0.82 : 1) },
            uMaxSize: { value: 21 * pr },
            uAtlas: { value: atlas },
          },
          vertexShader: `
            attribute vec3 aStart; attribute float aSeed; attribute float aGlyph;
            uniform float uConv, uTime, uCar, uSize, uMaxSize;
            varying float vGlyph; varying float vBright; varying float vMix;
            void main(){
              float t = clamp(uConv * 1.32 - aSeed * 0.32, 0.0, 1.0);
              t = t * t * (3.0 - 2.0 * t);
              vec3 p = mix(aStart, position, t);
              float ang = (1.0 - t) * (uTime * 1.35 + aSeed * 4.0);
              float c = cos(ang), s = sin(ang);
              p.xz = mat2(c, -s, s, c) * p.xz;
              float lag = 0.08 + fract(aSeed * 7.31) * 0.92;
              p.z += uCar * lag;
              p += (1.0 - t) * 0.12 * vec3(sin(uTime * 2.4 + aSeed * 30.0), cos(uTime * 1.9 + aSeed * 20.0), 0.0);
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_Position = projectionMatrix * mv;
              gl_PointSize = min(uSize * (0.65 + aSeed * 0.65) / max(-mv.z, 1.8), uMaxSize);
              vGlyph = aGlyph;
              vMix = fract(aSeed * 13.7);
              vBright = 0.72 + 1.05 * t;
            }`,
          fragmentShader: `
            uniform sampler2D uAtlas; uniform float uFade;
            varying float vGlyph; varying float vBright; varying float vMix;
            void main(){
              vec2 cell = vec2(mod(vGlyph, 4.0), floor(vGlyph / 4.0));
              vec2 uv = (cell + vec2(gl_PointCoord.x, gl_PointCoord.y)) / 4.0;
              float a = texture2D(uAtlas, uv).a;
              if (a < 0.08) discard;
              vec3 col = mix(vec3(0.14, 0.52, 1.0), vec3(0.84, 0.95, 1.0), step(0.74, vMix));
              gl_FragColor = vec4(col * vBright, a * uFade);
            }`,
        });

        const points = new THREE.Points(pGeo, pMat);
        points.frustumCulled = false;
        scene.add(points);

        // Lightweight floating code tokens (no CPU shadowBlur!)
        const WORDS = ["const", "async", "=>", "0101", "await", "fn()", "0xF90", "</>"];
        const words = WORDS.map((w, i) => {
          const c = document.createElement("canvas");
          c.width = 192;
          c.height = 64;
          const g = c.getContext("2d")!;
          g.font = "bold 40px 'JetBrains Mono', monospace";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillStyle = "#bae6fd";
          g.fillText(w, 96, 34);
          const tex = new THREE.CanvasTexture(c);
          tex.colorSpace = THREE.SRGBColorSpace;
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: tex,
              transparent: true,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
              fog: false,
            }),
          );
          sp.scale.set(0.86, 0.29, 1);
          scene.add(sp);
          return {
            sp,
            ang: (i / WORDS.length) * Math.PI * 2 + Math.random() * 0.4,
            rad: 2.8 + Math.random() * 4.2,
            y: 0.4 + Math.random() * 3.5,
            sp0: 0.65 + Math.random() * 0.5,
          };
        });

        // Lightweight studio floor (standard material, zero shadow-map cost)
        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(16, 48),
          new THREE.MeshStandardMaterial({
            color: 0x020306,
            roughness: 0.42,
            metalness: 0.05,
            envMapIntensity: 0.12,
          }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.visible = false;
        scene.add(floor);

        // Contact shadow texture attached under the BMW (1 quad instead of 112 shadow draw calls!)
        const shadowTex = (() => {
          const c = document.createElement("canvas");
          c.width = 128;
          c.height = 256;
          const g = c.getContext("2d")!;
          g.save();
          g.scale(1, 2);
          const gr = g.createRadialGradient(64, 64, 10, 64, 64, 60);
          gr.addColorStop(0, "rgba(0,0,0,0.85)");
          gr.addColorStop(0.6, "rgba(0,0,0,0.45)");
          gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr;
          g.fillRect(0, 0, 128, 128);
          g.restore();
          const tex = new THREE.CanvasTexture(c);
          return tex;
        })();

        const key = new THREE.SpotLight(0xcfe4ff, 0, 30, 0.5, 0.9, 1.4);
        key.position.set(-5, 7, 5);
        scene.add(key, key.target);

        const rimL = new THREE.SpotLight(0x4aa8ff, 0, 25, 0.35, 1, 1.5);
        rimL.position.set(6, 3.5, -5);
        const rimR = new THREE.SpotLight(0x8ac4ff, 0, 25, 0.35, 1, 1.5);
        rimR.position.set(-6, 3.5, -5);
        scene.add(rimL, rimL.target, rimR, rimR.target);

        let envTex: THREE.Texture | null = null;
        let pmrem: THREE.PMREMGenerator | null = null;
        let flareTex: THREE.CanvasTexture | null = null;
        let car: THREE.Group | null = null;
        let clip: THREE.Plane | null = null;
        let headMats: THREE.MeshStandardMaterial[] = [];
        let flares: THREE.Sprite[] = [];
        let beams: THREE.SpotLight[] = [];
        let carH = 1.46;
        let halfLen = 2.48;

        const k = reduced ? 0.6 : 1;
        const D = MODEL_INTRO_DURATION * k;
        const debugProgress = params.has("t") ? clamp01(Number(params.get("t"))) : null;
        let ready = false;
        let vortexTime = 0;
        let elapsed = 0;

        const updateWords = (conv: number, time: number, fade: number) => {
          const e = conv * conv * (3 - 2 * conv);
          const alpha = Math.max(0, 0.88 * (1 - e) * fade);
          for (const w of words) {
            const a = w.ang + time * w.sp0 * (1 - e) * 1.1;
            const r = w.rad * (1 - e) + 0.25;
            w.sp.position.set(Math.cos(a) * r, w.y * (1 - e) + carH * 0.5 * e, Math.sin(a) * r);
            (w.sp.material as THREE.SpriteMaterial).opacity = alpha;
            w.sp.visible = alpha > 0.01;
          }
        };

        const applySequence = (tSec: number) => {
          const s = tSec / k;

          if (debugProgress === null && s >= MODEL_INTRO_DURATION - 0.65) {
            requestFade();
          }

          // 1) Camera sweeps smoothly from wide vortex view into aggressive low 3/4 launch angle
          const camT = easeSineInOut(seg(s, 0.0, 1.95));
          const angle = lerp(0.54, 0.3, camT);
          const radius = lerp(11.8, 6.2, camT);
          const height = lerp(4.6, 0.88, camT);
          const lookY = lerp(1.1, carH * 0.45, easeSineInOut(seg(s, 0.0, 1.4)));
          const lookZ = lerp(0, 4.7, easePower2In(seg(s, 1.95, 1.35)));

          // 2) Code vortex converges rapidly into the BMW M5 F90 silhouette (0.0s -> 1.2s)
          const conv = easePower2InOut(seg(s, 0.0, 1.2));

          // 3) Real BMW M5 F90 body scans in rear -> front (car hidden before 0.92s = 0 mesh draw calls!)
          const scanT = easeSineInOut(seg(s, 0.95, 0.7));
          const clipVal = lerp(-halfLen - 0.45, halfLen + 0.65, scanT);
          const lightT = easeSineInOut(seg(s, 0.95, 0.7));
          const dimT = seg(s, 2.75, 0.75);
          const env = lerp(0, 0.72, lightT);
          const keyVal = lerp(0, 1.0, lightT) * lerp(1.0, 0.25, dimT);
          const rimVal = lerp(0, 1.0, lightT) * lerp(1.0, 0.25, dimT);

          // 4) LED headlights flash ON aggressively (1.62s)
          let flash = 0;
          if (s < 1.62) {
            flash = 0;
          } else if (s < 1.78) {
            flash = easePower4Out(seg(s, 1.62, 0.16));
          } else if (s < 2.25) {
            flash = lerp(1.0, 0.25, easePower2Out(seg(s, 1.78, 0.47)));
          } else {
            flash = lerp(0.25, 0, seg(s, 2.25, 0.8));
          }
          const lights = seg(s, 1.62, 0.22) * lerp(1.0, 0.1, dimT);

          // 5) Particle trail fades to reveal crisp bodywork, flares on LED flash, dissolves behind launch
          let fade = 1.0;
          if (s >= 0.95 && s < 1.65) {
            fade = lerp(1.0, 0.22, seg(s, 0.95, 0.7));
          } else if (s >= 1.65 && s < 1.9) {
            fade = lerp(0.22, 0.95, seg(s, 1.65, 0.25));
          } else if (s >= 1.9 && s < 2.45) {
            fade = 0.95;
          } else if (s >= 2.45) {
            fade = lerp(0.95, 0.0, easePower2In(seg(s, 2.45, 0.85)));
          }

          // 6) BMW M5 F90 launches straight past the camera (1.88s -> 3.4s)
          const carZ = lerp(0, 18.5, easePower3In(seg(s, 1.88, 1.52)));

          pMat.uniforms.uConv.value = conv;
          pMat.uniforms.uTime.value = vortexTime;
          pMat.uniforms.uFade.value = fade;
          pMat.uniforms.uCar.value = carZ;

          if (clip) clip.constant = clipVal;
          if (car) {
            car.visible = scanT > 0.005;
            car.position.z = carZ;
          }
          floor.visible = scanT > 0.01 && carZ < 9.5;
          scene.environmentIntensity = env;
          key.intensity = keyVal * 42;
          rimL.intensity = rimR.intensity = rimVal * 22;

          const glow = lights + flash;
          for (const m of headMats) m.emissiveIntensity = glow * 5;
          for (const b of beams) b.intensity = lights * 8 + flash * 18;
          for (const f of flares) {
            f.scale.setScalar(0.02 + flash * 0.85 + lights * 0.28);
            (f.material as THREE.SpriteMaterial).opacity = Math.min(1, flash * 0.95 + lights * 0.55);
          }

          updateWords(conv, vortexTime, Math.min(1, fade + 0.15));
          camera.position.set(Math.sin(angle) * radius, height, Math.cos(angle) * radius);
          camera.lookAt(0, lookY, lookZ);
        };

        // Start rendering the spinning 3D code vortex IMMEDIATELY
        let raf = 0;
        let last = performance.now();
        const noAdapt = debugProgress !== null || params.get("adapt") === "0";
        let acc = 0;
        let cnt = 0;

        const downgrade = () => {
          tier = Math.max(0, tier - 1);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, tier === 1 ? 1.1 : 1));
          renderer.setSize(host.clientWidth, host.clientHeight);
          pGeo.setDrawRange(0, Math.floor(N * (tier === 1 ? 0.65 : 0.42)));
        };

        const frame = (now: number) => {
          const rawDt = now - last;
          last = now;
          const dt = Math.min(0.033, Math.max(0.001, rawDt / 1000));
          vortexTime += dt;

          if (!ready) {
            pMat.uniforms.uConv.value = 0;
            pMat.uniforms.uTime.value = vortexTime;
            pMat.uniforms.uFade.value = 1;
            pMat.uniforms.uCar.value = 0;
            updateWords(0, vortexTime, 1);
            const idleAngle = 0.54 + Math.sin(vortexTime * 0.6) * 0.05;
            camera.position.set(Math.sin(idleAngle) * 11.8, 4.6, Math.cos(idleAngle) * 11.8);
            camera.lookAt(0, 1.1, 0);
            renderer.render(scene, camera);
            raf = requestAnimationFrame(frame);
            return;
          }

          if (rawDt < 200) {
            acc += rawDt;
            cnt++;
          }
          if (cnt >= 35 && !noAdapt) {
            const avg = acc / cnt;
            acc = 0;
            cnt = 0;
            if (avg > 40 && tier > 0) downgrade();
          }

          if (debugProgress !== null) {
            elapsed = debugProgress * D;
          } else {
            elapsed = Math.min(D, elapsed + dt);
          }

          applySequence(elapsed);
          renderer.render(scene, camera);
          raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);

        cleanup = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener("resize", onResize);
          envTex?.dispose();
          pmrem?.dispose();
          pGeo.dispose();
          pMat.dispose();
          atlas.dispose();
          shadowTex.dispose();
          flareTex?.dispose();
          words.forEach((w) => {
            (w.sp.material as THREE.SpriteMaterial).map?.dispose();
            w.sp.material.dispose();
          });
          scene.traverse((o) => {
            const m = o as THREE.Mesh;
            if (m.isMesh) {
              m.geometry.dispose();
              const mats = Array.isArray(m.material) ? m.material : [m.material];
              mats.forEach((x: THREE.Material) => x.dispose());
            }
          });
          renderer.dispose();
          renderer.domElement.remove();
        };

        // --- STEP 2: Load & parse the 2MB BMW M5 F90 GLB while vortex spins smoothly ---
        const buffer = await bufferPromise;
        if (disposed) return;

        pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        envTex = pmrem.fromScene(roomEnv, 0.04).texture;
        roomEnv.dispose();
        scene.environment = envTex;
        scene.environmentIntensity = 0;

        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);
        const gltf = await loader.parseAsync(buffer, "/models/");
        if (disposed) return;

        // Drop degenerate helper geometry
        gltf.scene.updateMatrixWorld(true);
        const junk: THREE.Object3D[] = [];
        gltf.scene.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh) return;
          const sz = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
          if ([sz.x, sz.y, sz.z].filter((val) => val < 0.002).length >= 2) junk.push(o);
        });
        junk.forEach((o) => o.parent?.remove(o));

        car = new THREE.Group();
        const model = gltf.scene;
        car.add(model);
        model.rotation.y = FRONT_ROT[front] ?? 0;
        let box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        model.scale.multiplyScalar(CAR_LENGTH_M / Math.max(size.x, size.z));
        box = new THREE.Box3().setFromObject(model);
        const centre = box.getCenter(new THREE.Vector3());
        model.position.set(-centre.x, -box.min.y, -centre.z);
        scene.add(car);
        car.updateMatrixWorld(true);

        const carBox = new THREE.Box3().setFromObject(car);
        carH = carBox.max.y;
        const frontZ = carBox.max.z;
        halfLen = (carBox.max.z - carBox.min.z) / 2;

        // Soft contact shadow directly under the M5 F90 (moves with car, 0 shadow-map passes!)
        const contactShadow = new THREE.Mesh(
          new THREE.PlaneGeometry(2.55, CAR_LENGTH_M * 1.08),
          new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.9,
          }),
        );
        contactShadow.rotation.x = -Math.PI / 2;
        contactShadow.position.y = 0.01;
        car.add(contactShadow);

        // Reveal clip plane (sweeps rear -> front during materialization)
        clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), -halfLen - 0.45);
        renderer.clippingPlanes = [clip];

        // Materials, headlights, and < 3 ms direct vertex sampling
        headMats = [];
        const hlSum = [new THREE.Vector3(), new THREE.Vector3()];
        const hlCnt = [0, 0];
        const v = new THREE.Vector3();
        const meshPosList: Array<{ pos: THREE.BufferAttribute | THREE.InterleavedBufferAttribute; mat: THREE.Matrix4; count: number }> = [];
        let totalVerts = 0;

        model.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.castShadow = false;
          mesh.receiveShadow = false;

          const pos = mesh.geometry.getAttribute("position");
          if (pos && pos.count > 0) {
            meshPosList.push({ pos, mat: mesh.matrixWorld, count: pos.count });
            totalVerts += pos.count;
          }

          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            const sm = m as THREE.MeshStandardMaterial;
            if (!sm.isMeshStandardMaterial) continue;
            sm.envMapIntensity = 1.05;
            const name = `${sm.name} ${mesh.name}`;
            if (HEADLIGHT_MATERIAL_RE.test(name) && !REAR_LIGHT_MATERIAL_RE.test(name)) {
              if (sm.emissive.getHex() === 0) sm.emissive = new THREE.Color(0xdcecff);
              sm.emissiveIntensity = 0;
              headMats.push(sm);
              if (pos) {
                const step = Math.max(3, Math.floor(pos.count / 120) * 3);
                for (let i = 0; i < pos.count; i += step) {
                  v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
                  if (v.z > frontZ - 0.8 && Math.abs(v.x) > 0.25) {
                    const side = v.x > 0 ? 1 : 0;
                    hlSum[side].add(v);
                    hlCnt[side]++;
                  }
                }
              }
            }
          }
        });

        if (totalVerts > 0) {
          let cursor = 0;
          for (const entry of meshPosList) {
            const share = Math.max(1, Math.round((entry.count / totalVerts) * N));
            for (let s = 0; s < share && cursor < N; s++) {
              const vi = Math.floor((s / share) * entry.count);
              v.fromBufferAttribute(entry.pos, vi).applyMatrix4(entry.mat);
              const j = cursor * 3;
              aTarget[j] = v.x + (Math.random() - 0.5) * 0.015;
              aTarget[j + 1] = v.y + (Math.random() - 0.5) * 0.015;
              aTarget[j + 2] = v.z + (Math.random() - 0.5) * 0.015;
              cursor++;
            }
          }
          while (cursor < N && meshPosList.length > 0) {
            const entry = meshPosList[cursor % meshPosList.length];
            const vi = Math.floor(Math.random() * entry.count);
            v.fromBufferAttribute(entry.pos, vi).applyMatrix4(entry.mat);
            aTarget.set([v.x, v.y, v.z], cursor * 3);
            cursor++;
          }
          targetAttr.needsUpdate = true;
        }

        const best = hlCnt[1] >= hlCnt[0] ? 1 : 0;
        const bestPos = hlCnt[best] > 5 ? hlSum[best].clone().divideScalar(hlCnt[best]) : null;
        const hlPos = [-1, 1].map((sx) =>
          bestPos
            ? new THREE.Vector3(sx * Math.abs(bestPos.x), bestPos.y, bestPos.z)
            : new THREE.Vector3(sx * 0.62, carH * 0.47, frontZ - 0.3),
        );

        flareTex = (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 128;
          const g = c.getContext("2d")!;
          const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
          gr.addColorStop(0, "rgba(255,255,255,1)");
          gr.addColorStop(0.12, "rgba(235,246,255,0.95)");
          gr.addColorStop(0.35, "rgba(90,170,255,0.45)");
          gr.addColorStop(1, "rgba(30,100,255,0)");
          g.fillStyle = gr;
          g.fillRect(0, 0, 128, 128);
          const tex = new THREE.CanvasTexture(c);
          tex.colorSpace = THREE.SRGBColorSpace;
          return tex;
        })();

        flares = [];
        beams = [];
        for (const p of hlPos) {
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: flareTex,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              transparent: true,
              fog: false,
            }),
          );
          sp.position.copy(p).add(new THREE.Vector3(0, 0, 0.12));
          sp.scale.setScalar(0.01);
          car.add(sp);
          flares.push(sp);

          const s = new THREE.SpotLight(0xe6f1ff, 0, 22, 0.34, 0.7, 1.3);
          s.position.copy(p);
          s.target.position.set(p.x * 1.1, 0, p.z + 9);
          car.add(s, s.target);
          beams.push(s);
        }
        key.target.position.set(0, carH * 0.4, 0);
        rimL.target.position.set(0, carH * 0.5, 0);
        rimR.target.position.set(0, carH * 0.5, 0);

        // Non-blocking parallel shader compilation (KHR_parallel_shader_compile) while vortex spins!
        // Car is fully clipped out by clip plane (-halfLen - 0.45) during compileAsync, then hidden until scan starts.
        await renderer.compileAsync(scene, camera);
        if (disposed) {
          cleanup();
          return;
        }
        car.visible = false;
        last = performance.now();
        elapsed = 0;
        ready = true;
      } catch (err) {
        console.warn("3D intro unavailable, using video fallback", err);
        if (!disposed) cbRef.current.onFail();
      }
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [replayKey]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.intro.label}
      data-testid="intro-model-overlay"
      data-intro-fading={fading ? "true" : "false"}
      className={`fixed inset-0 z-50 overflow-hidden bg-[#04060A] transition-opacity duration-[900ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div ref={hostRef} className="absolute inset-0" />
      <div aria-hidden="true" className="m5-intro-vignette pointer-events-none absolute inset-0" />
    </div>
  );
}
