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
  /** Called if the GLB or WebGL fails, so the caller can fall back to the video intro */
  onFail: () => void;
}

const FRONT_ROT: Record<FrontAxis, number> = {
  "+z": 0,
  "-z": Math.PI,
  "+x": -Math.PI / 2,
  "-x": Math.PI / 2,
};

// Module-level cached GLB buffer so Replay Intro starts on frame 1 with 0 network latency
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
        // Fetch the GLB immediately in parallel with Three.js + Meshopt module imports
        const bufferPromise = fetchModelBuffer();
        const [THREE, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }, gsapMod] =
          await Promise.all([
            import("three"),
            import("three/examples/jsm/loaders/GLTFLoader.js"),
            import("three/examples/jsm/libs/meshopt_decoder.module.js"),
            import("three/examples/jsm/environments/RoomEnvironment.js"),
            import("gsap"),
          ]);
        const gsap = gsapMod.gsap ?? gsapMod.default;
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
        const pr = Math.min(window.devicePixelRatio, tier === 2 ? 1.75 : tier === 1 ? 1.35 : 1.0);
        renderer.setPixelRatio(pr);
        renderer.setSize(host.clientWidth, host.clientHeight);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.shadowMap.enabled = tier > 0;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        host.prepend(renderer.domElement);
        renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
        renderer.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          if (!disposed && !fadeOnce.current) cbRef.current.onFail();
        });

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x04060a);
        scene.fog = new THREE.Fog(0x04060a, 11, 28);
        const camera = new THREE.PerspectiveCamera(34, host.clientWidth / host.clientHeight, 0.1, 80);

        // Build studio reflections while GLB downloads
        const pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
        roomEnv.dispose();
        scene.environment = envTex;
        scene.environmentIntensity = 0.72;

        // Dark studio floor
        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(18, 64),
          new THREE.MeshPhysicalMaterial({
            color: 0x020306,
            roughness: 0.36,
            metalness: 0,
            specularIntensity: 0.08,
            envMapIntensity: 0.12,
          }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        scene.add(floor);

        // Studio lights — active immediately so the BMW is visible on Frame 1
        const key = new THREE.SpotLight(0xcfe4ff, 42, 32, 0.52, 0.9, 1.35);
        key.position.set(-5, 7, 5);
        key.castShadow = tier > 0;
        key.shadow.mapSize.set(tier === 2 ? 1024 : 512, tier === 2 ? 1024 : 512);
        key.shadow.radius = 6;
        key.shadow.bias = -0.0002;
        scene.add(key, key.target);

        const rimL = new THREE.SpotLight(0x4aa8ff, 22, 26, 0.38, 1, 1.4);
        rimL.position.set(6, 3.5, -5);
        const rimR = new THREE.SpotLight(0x8ac4ff, 22, 26, 0.38, 1, 1.4);
        rimR.position.set(-6, 3.5, -5);
        scene.add(rimL, rimL.target, rimR, rimR.target);

        // Parse cached/downloaded GLB via MeshoptDecoder
        const buffer = await bufferPromise;
        if (disposed) return;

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

        const car = new THREE.Group();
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
        const carH = carBox.max.y;
        const frontZ = carBox.max.z;

        // Materials & LED headlights
        const headMats: THREE.MeshStandardMaterial[] = [];
        const hlSum = [new THREE.Vector3(), new THREE.Vector3()];
        const hlCnt = [0, 0];
        const v = new THREE.Vector3();
        model.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.castShadow = tier > 0;
          mesh.receiveShadow = tier > 0;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            const sm = m as THREE.MeshStandardMaterial;
            if (!sm.isMeshStandardMaterial) continue;
            sm.envMapIntensity = 1.05;
            const name = `${sm.name} ${mesh.name}`;
            if (HEADLIGHT_MATERIAL_RE.test(name) && !REAR_LIGHT_MATERIAL_RE.test(name)) {
              if (sm.emissive.getHex() === 0) sm.emissive = new THREE.Color(0xdcecff);
              sm.emissiveIntensity = 1.2;
              headMats.push(sm);
              const pos = mesh.geometry.getAttribute("position");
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
        });

        const best = hlCnt[1] >= hlCnt[0] ? 1 : 0;
        const bestPos = hlCnt[best] > 5 ? hlSum[best].clone().divideScalar(hlCnt[best]) : null;
        const hlPos = [-1, 1].map((sx) =>
          bestPos
            ? new THREE.Vector3(sx * Math.abs(bestPos.x), bestPos.y, bestPos.z)
            : new THREE.Vector3(sx * 0.62, carH * 0.47, frontZ - 0.3),
        );

        // LED headlight flares + beams parented to the car
        const flareTex = (() => {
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

        const flares: THREE.Sprite[] = [];
        const beams: THREE.SpotLight[] = [];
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
          sp.scale.setScalar(0.32);
          car.add(sp);
          flares.push(sp);

          const s = new THREE.SpotLight(0xe6f1ff, 8, 22, 0.34, 0.7, 1.3);
          s.position.copy(p);
          s.target.position.set(p.x * 1.1, 0, p.z + 9);
          car.add(s, s.target);
          beams.push(s);
        }
        key.target.position.set(0, carH * 0.4, 0);
        rimL.target.position.set(0, carH * 0.5, 0);
        rimR.target.position.set(0, carH * 0.5, 0);

        // Lightweight procedural code-glyph slipstream trail (< 1 ms CPU setup, 0 mesh-sampling freeze)
        const N = tier === 0 ? 900 : tier === 1 ? 1800 : 3000;
        const aBase = new Float32Array(N * 3);
        const aSeed = new Float32Array(N);
        const aGlyph = new Float32Array(N);
        for (let i = 0; i < N; i++) {
          const side = Math.random() < 0.5 ? -1 : 1;
          const x = side * (0.55 + Math.pow(Math.random(), 1.3) * 1.15);
          const y = 0.08 + Math.pow(Math.random(), 1.2) * (carH * 0.92);
          const z = -2.4 + Math.random() * 4.6;
          aBase.set([x, y, z], i * 3);
          aSeed[i] = Math.random();
          aGlyph[i] = Math.floor(Math.random() * 16);
        }

        const atlas = (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 256;
          const g = c.getContext("2d")!;
          g.fillStyle = "#fff";
          g.font = "bold 44px 'JetBrains Mono', monospace";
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
        pGeo.setAttribute("position", new THREE.BufferAttribute(aBase, 3));
        pGeo.setAttribute("aSeed", new THREE.BufferAttribute(aSeed, 1));
        pGeo.setAttribute("aGlyph", new THREE.BufferAttribute(aGlyph, 1));
        pGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);

        const pMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uTime: { value: 0 },
            uFade: { value: 0.75 },
            uCar: { value: -2.2 },
            uSize: { value: 46 * pr * (mobile ? 0.8 : 1) },
            uAtlas: { value: atlas },
          },
          vertexShader: `
            attribute float aSeed; attribute float aGlyph;
            uniform float uTime, uCar, uSize;
            varying float vGlyph; varying float vMix;
            void main(){
              vec3 p = position;
              float lag = 0.14 + fract(aSeed * 7.31) * 0.84;
              p.z += uCar * lag;
              p.x += sin(uTime * 3.0 + aSeed * 25.0) * 0.06;
              p.y += cos(uTime * 2.4 + aSeed * 18.0) * 0.04;
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_Position = projectionMatrix * mv;
              gl_PointSize = min(uSize * (0.5 + aSeed * 0.65) / max(-mv.z, 1.5), uSize * 0.45);
              vGlyph = aGlyph;
              vMix = fract(aSeed * 13.7);
            }`,
          fragmentShader: `
            uniform sampler2D uAtlas; uniform float uFade;
            varying float vGlyph; varying float vMix;
            void main(){
              vec2 cell = vec2(mod(vGlyph, 4.0), floor(vGlyph / 4.0));
              vec2 uv = (cell + vec2(gl_PointCoord.x, gl_PointCoord.y)) / 4.0;
              float a = texture2D(uAtlas, uv).a;
              if (a < 0.08) discard;
              vec3 col = mix(vec3(0.14, 0.52, 1.0), vec3(0.75, 0.93, 1.0), step(0.75, vMix));
              gl_FragColor = vec4(col * 1.25, a * uFade);
            }`,
        });
        const points = new THREE.Points(pGeo, pMat);
        points.frustumCulled = false;
        scene.add(points);

        // --- Instant BMW M5 F90 Launch Timeline (car visible & launching immediately) ---
        const rig = { angle: 0.36, radius: 6.7, height: 0.96, lookY: carH * 0.44, lookZ: -0.4 };
        const st = {
          fade: 0.2,
          lights: 0.45,
          flash: 0.15,
          key: 0.95,
          rim: 0.95,
          env: 0.72,
          carZ: -2.2,
          time: 0,
        };

        const apply = (dt: number) => {
          st.time += dt;
          pMat.uniforms.uTime.value = st.time;
          pMat.uniforms.uFade.value = st.fade;
          pMat.uniforms.uCar.value = st.carZ;
          car.position.z = st.carZ;
          floor.visible = st.carZ < 10;
          scene.environmentIntensity = st.env;
          key.intensity = st.key * 42;
          rimL.intensity = rimR.intensity = st.rim * 22;
          const glow = st.lights + st.flash;
          for (const m of headMats) m.emissiveIntensity = glow * 5;
          for (const b of beams) b.intensity = st.lights * 8 + st.flash * 18;
          for (const f of flares) {
            f.scale.setScalar(0.08 + st.flash * 0.85 + st.lights * 0.28);
            (f.material as THREE.SpriteMaterial).opacity = Math.min(1, st.flash * 0.95 + st.lights * 0.55);
          }
          camera.position.set(
            Math.sin(rig.angle) * rig.radius,
            rig.height,
            Math.cos(rig.angle) * rig.radius,
          );
          camera.lookAt(0, rig.lookY, rig.lookZ);
        };

        const k = reduced ? 0.65 : 1;
        const D = MODEL_INTRO_DURATION * k;
        const tl = gsap.timeline();
        // Start cross-dissolving into Hero while the BMW roars past the lens
        tl.call(requestFade, [], 1.55 * k);
        // 1) Immediate LED headlight flash & camera punch-in
        tl.to(st, { flash: 1.0, lights: 1.0, duration: 0.2 * k, ease: "power4.out" }, 0)
          .to(st, { fade: 0.9, duration: 0.25 * k, ease: "power2.out" }, 0.05 * k)
          .to(st, { flash: 0.28, duration: 0.45 * k, ease: "power2.out" }, 0.2 * k)
          .to(rig, { angle: 0.26, radius: 5.9, height: 0.84, duration: 1.8 * k, ease: "sine.inOut" }, 0)
          // 2) BMW launches forward immediately past the camera
          .to(st, { carZ: 18.5, duration: 2.05 * k, ease: "power3.in" }, 0.12 * k)
          .to(rig, { lookZ: 4.8, duration: 1.85 * k, ease: "power2.in" }, 0.2 * k)
          .to(st, { fade: 0, duration: 0.85 * k, ease: "power1.in" }, 1.25 * k)
          .to(st, { lights: 0.1, flash: 0, key: 0.25, rim: 0.25, duration: 0.75 * k }, 1.65 * k)
          .to({}, { duration: 0.01 }, D);

        if (params.has("t")) tl.pause().progress(Number(params.get("t")));

        const onResize = () => {
          renderer.setSize(host.clientWidth, host.clientHeight);
          camera.aspect = host.clientWidth / host.clientHeight;
          camera.fov = camera.aspect < 1 ? 48 : 34;
          camera.updateProjectionMatrix();
        };
        onResize();
        window.addEventListener("resize", onResize);

        // Render Frame 1 immediately before first RAF tick
        apply(0);
        renderer.render(scene, camera);

        let raf = 0;
        let last = performance.now();
        const noAdapt = params.has("t") || params.get("adapt") === "0";
        let acc = 0;
        let cnt = 0;
        const started = performance.now();

        const downgrade = () => {
          tier = Math.max(0, tier - 1);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, tier === 1 ? 1.2 : 1));
          renderer.setSize(host.clientWidth, host.clientHeight);
          pGeo.setDrawRange(0, Math.floor(N * (tier === 1 ? 0.55 : 0.3)));
          if (tier === 0) {
            key.castShadow = false;
            renderer.shadowMap.enabled = false;
          }
        };

        const frame = (now: number) => {
          const rawDt = now - last;
          if (rawDt < 500) {
            acc += rawDt;
            cnt++;
          }
          if (cnt >= 30 && !noAdapt) {
            const avg = acc / cnt;
            acc = 0;
            cnt = 0;
            if (avg > 45) {
              if (tier > 0) downgrade();
              else if (avg > 95 && performance.now() - started < 2200 && !fadeOnce.current) {
                cbRef.current.onFail();
                return;
              }
            }
          }
          apply(Math.min(0.05, rawDt / 1000));
          last = now;
          renderer.render(scene, camera);
          raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);

        cleanup = () => {
          tl.kill();
          cancelAnimationFrame(raf);
          window.removeEventListener("resize", onResize);
          envTex.dispose();
          pmrem.dispose();
          pGeo.dispose();
          pMat.dispose();
          atlas.dispose();
          flareTex.dispose();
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
        if (disposed) cleanup();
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
      {!fading && (
        <button
          type="button"
          onClick={() => {
            if (fadeOnce.current) return;
            fadeOnce.current = true;
            cbRef.current.onBeginFade();
          }}
          data-testid="skip-intro-btn"
          autoFocus
          className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-[60] inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#04060A]/80 px-4 py-2 font-mono text-xs tracking-wide text-slate-200 transition-colors hover:border-[#38BDF8]/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] sm:right-6 sm:bottom-6 sm:min-h-0 sm:px-3.5"
        >
          <span>{t.intro.skip}</span>
          <span className="hidden text-[#38BDF8] sm:inline">[ESC]</span>
        </button>
      )}
    </div>
  );
}
