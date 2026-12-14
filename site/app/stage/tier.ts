// Which hero tier a visitor gets. Pure function so it can be unit-tested; the browser probe is separate.

export type Tier = 0 | 1 | 2;
export type Quality = "high" | "lite";

export interface Capabilities {
  reducedMotion: boolean;
  paused: boolean;
  saveData: boolean;
  width: number;
  finePointer: boolean;
  cores: number | undefined;
  /** navigator.deviceMemory in GB, where the browser reports it. */
  memory: number | undefined;
  webgl2: boolean;
  /** True when WebGL 2 is only available with a major performance caveat (software rendering). */
  perfCaveat: boolean;
}

export interface TierChoice {
  tier: Tier;
  quality: Quality;
  /**
   * For mobile WebGL: load only after the first interaction, so the first screen stays light, and
   * then at the first quiet moment with the stage on screen (whenQuiet.ts).
   */
  deferUntilInteraction: boolean;
  reason: string;
}

export const DESKTOP_MIN = 1100;

export function chooseTier(c: Capabilities, override?: string | null): TierChoice {
  if (override === "0" || override === "1" || override === "2") {
    const tier = Number(override) as Tier;
    const lite = c.width < DESKTOP_MIN || !c.finePointer;
    return {
      tier,
      quality: lite ? "lite" : "high",
      deferUntilInteraction: false,
      reason: `override ?tier=${override}`,
    };
  }
  if (c.reducedMotion) return still("reduced motion requested");
  if (c.paused) return still("motion paused on this site");
  if (c.saveData) return still("data saver on");

  const desktop = c.width >= DESKTOP_MIN && c.finePointer;
  if (!c.webgl2) return css("WebGL 2 unavailable");
  if (c.perfCaveat) return css("WebGL 2 only with a major performance caveat");

  if (desktop) {
    if ((c.cores ?? 4) < 4) return css("fewer than 4 processor threads");
    if (c.memory !== undefined && c.memory < 4) return css("less than 4 GB memory");
    return { tier: 2, quality: "high", deferUntilInteraction: false, reason: "capable desktop" };
  }

  // Phones and tablets: a lighter WebGL scene, only on clearly capable hardware.
  if ((c.cores ?? 0) < 6) return css("mobile: fewer than 6 processor threads reported");
  if (c.memory !== undefined && c.memory < 4) return css("mobile: less than 4 GB memory");
  return {
    tier: 2,
    quality: "lite",
    deferUntilInteraction: true,
    reason: "capable mobile (lite scene)",
  };
}

function still(reason: string): TierChoice {
  return { tier: 0, quality: "lite", deferUntilInteraction: false, reason };
}
function css(reason: string): TierChoice {
  return { tier: 1, quality: "lite", deferUntilInteraction: false, reason };
}

/** Browser probe. Creates and immediately releases a WebGL 2 context. */
export function probeCapabilities(paused: boolean): Capabilities {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  let webgl2 = false;
  let perfCaveat = false;
  try {
    const canvas = document.createElement("canvas");
    const strict = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (strict) {
      webgl2 = true;
      strict.getExtension("WEBGL_lose_context")?.loseContext();
    } else {
      const loose = document.createElement("canvas").getContext("webgl2");
      if (loose) {
        webgl2 = true;
        perfCaveat = true;
        loose.getExtension("WEBGL_lose_context")?.loseContext();
      }
    }
  } catch {
    webgl2 = false;
  }
  return {
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    paused,
    saveData: nav.connection?.saveData === true,
    width: window.innerWidth,
    finePointer: matchMedia("(pointer: fine)").matches,
    cores: nav.hardwareConcurrency,
    memory: nav.deviceMemory,
    webgl2,
    perfCaveat,
  };
}
