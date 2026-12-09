import { IntroVideoOverlay } from "./IntroVideoOverlay";

interface IntroOverlayProps {
  fading: boolean;
  replayKey: number;
  onBeginFade: () => void;
}

/**
 * Plays the pre-rendered studio 60 FPS BMW M5 F90 code-assembly video directly via
 * hardware H.264 decoding — 0 shader compile stutter, 0 Three.js download, buttery smooth
 * on everything from old budget phones to high-refresh desktops.
 */
export function IntroOverlay(props: IntroOverlayProps) {
  return <IntroVideoOverlay {...props} />;
}
