/**
 * Settings for the 3D BMW M5 F90 intro.
 * The GLB model lives in public/models/m5_f90.glb (Meshopt + WebP compressed).
 * If WebGL is unavailable or Data Saver is enabled, the site falls back to the lightweight video intro.
 */
export const MODEL_URL = "/models/m5_f90.glb";

/** Real-world car length in meters — model is scaled to match */
export const CAR_LENGTH_M = 4.97;

/**
 * Forward axis in the model's native coordinates.
 * Allowed: "+z" | "-z" | "+x" | "-x". Overridable via ?front=-z
 */
export type FrontAxis = "+z" | "-z" | "+x" | "-x";
export const MODEL_FRONT_AXIS: FrontAxis = "+x";

/** If the model fails to load within this budget, fall back to the video intro */
export const MODEL_LOAD_TIMEOUT_MS = 8000;

/** Total fast code-assembly + BMW launch intro duration in seconds */
export const MODEL_INTRO_DURATION = 3.45;

/** Material / mesh name patterns for front and rear lighting */
export const HEADLIGHT_MATERIAL_RE = /LightEmissive|head|lamp|drl|^material_95$/i;
export const REAR_LIGHT_MATERIAL_RE = /tail|rear|brake|back/i;

/**
 * Synchronous capability check — avoids any blocking HEAD round-trip or loading screen.
 */
export function canUse3DIntro(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (conn?.saveData || conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g") {
    return false;
  }
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Attribution (CC-BY-4.0 requires crediting the author) */
export const MODEL_CREDIT = {
  title: "BMW M5 F90",
  author: "RES1N",
  authorUrl: "https://sketchfab.com/Resinnnn",
  sourceUrl: "https://sketchfab.com/3d-models/bmw-m5-f90-5478e978bd634337adc8e3dc413fbfa3",
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
};
