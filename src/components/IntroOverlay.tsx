import { useState } from "react";
import { CarModelIntro } from "./CarModelIntro";
import { IntroVideoOverlay } from "./IntroVideoOverlay";
import { canUse3DIntro } from "./modelIntroConfig";

interface IntroOverlayProps {
  fading: boolean;
  replayKey: number;
  onBeginFade: () => void;
}

type Mode = "model" | "video";

/**
 * Launches the 3D BMW M5 F90 intro directly without any checking phase or loading screen.
 * Falls back transparently to the lightweight video intro only if WebGL or model loading fails.
 */
export function IntroOverlay(props: IntroOverlayProps) {
  const [mode, setMode] = useState<Mode>(() => (canUse3DIntro() ? "model" : "video"));

  if (mode === "model") {
    return <CarModelIntro {...props} onFail={() => setMode("video")} />;
  }
  return <IntroVideoOverlay {...props} />;
}
