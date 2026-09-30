import type { TelemetryEvent } from "./telemetry-types.js";
import { isTelemetryEnabled } from "./telemetry-types.js";

export async function sendTelemetry(event: TelemetryEvent): Promise<void> {
  if (!isTelemetryEnabled()) return;
  if (typeof window === "undefined") return;
  if (window.navigator?.doNotTrack === "1") return;

  try {
    await fetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
      keepalive: true,
    });
  } catch {
    // Best-effort only — never block UX
  }

  if (process.env.NODE_ENV === "development") {
    console.debug("[udc-telemetry]", event);
  }
}
