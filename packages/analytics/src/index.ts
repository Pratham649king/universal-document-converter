import { sendTelemetry } from "./send-telemetry.js";
import {
  isTelemetryEnabled,
  type AuthErrorTelemetry,
  type ClientErrorTelemetry,
  type WebVitalTelemetry,
} from "./telemetry-types.js";
export {
  isTelemetryEnabled,
  parseTelemetryEvent,
  type TelemetryEvent,
} from "./telemetry-types.js";

export interface ConversionAnalyticsEvent {
  toolId: string;
  success: boolean;
  durationMs: number;
  inputFormat: string;
  outputFormat: string;
  sizeBucket: string;
  engineId?: string;
  errorCode?: string;
}

let analyticsFlagEnabled =
  typeof process !== "undefined" &&
  process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";

export function setAnalyticsEnabled(value: boolean): void {
  analyticsFlagEnabled = value;
}

export function trackConversion(event: ConversionAnalyticsEvent): void {
  if (!isTelemetryEnabled() && !analyticsFlagEnabled) return;
  if (typeof window !== "undefined" && window.navigator?.doNotTrack === "1") {
    return;
  }

  void sendTelemetry({
    type: "conversion",
    toolId: event.toolId,
    success: event.success,
    durationMs: event.durationMs,
    inputFormat: event.inputFormat,
    outputFormat: event.outputFormat,
    sizeBucket: event.sizeBucket,
    engineId: event.engineId,
    errorCode: event.errorCode,
  });
}

export function trackClientError(event: Omit<ClientErrorTelemetry, "type">): void {
  if (!isTelemetryEnabled()) return;
  void sendTelemetry({ type: "client_error", ...event });
}

export function trackAuthError(event: Omit<AuthErrorTelemetry, "type">): void {
  if (!isTelemetryEnabled()) return;
  void sendTelemetry({ type: "auth_error", ...event });
}

export function trackWebVital(event: Omit<WebVitalTelemetry, "type">): void {
  if (!isTelemetryEnabled()) return;
  void sendTelemetry({ type: "web_vital", ...event });
}
