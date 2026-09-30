export type TelemetryEventType =
  | "conversion"
  | "client_error"
  | "auth_error"
  | "web_vital";

export interface ConversionTelemetry {
  type: "conversion";
  toolId: string;
  success: boolean;
  durationMs: number;
  inputFormat: string;
  outputFormat: string;
  sizeBucket: string;
  engineId?: string;
  errorCode?: string;
}

export interface ClientErrorTelemetry {
  type: "client_error";
  surface: string;
  code?: string;
}

export interface AuthErrorTelemetry {
  type: "auth_error";
  code: string;
  mode?: "sign-in" | "sign-up";
}

export interface WebVitalTelemetry {
  type: "web_vital";
  name: string;
  value: number;
  rating?: string;
}

export type TelemetryEvent =
  | ConversionTelemetry
  | ClientErrorTelemetry
  | AuthErrorTelemetry
  | WebVitalTelemetry;

const FORBIDDEN_KEYS = [
  "filename",
  "fileName",
  "password",
  "email",
  "token",
  "jwt",
  "authorization",
  "content",
  "blob",
  "documentText",
] as const;

export function isTelemetryEnabled(): boolean {
  if (typeof process === "undefined") return false;
  return (
    process.env.NEXT_PUBLIC_TELEMETRY_ENABLED === "true" ||
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true"
  );
}

function hasForbiddenKeys(obj: Record<string, unknown>): boolean {
  for (const key of FORBIDDEN_KEYS) {
    if (key in obj && obj[key] != null) return true;
  }
  return false;
}

function clampString(value: unknown, max: number): string {
  return String(value ?? "").slice(0, max);
}

export function parseTelemetryEvent(input: unknown): TelemetryEvent | null {
  if (!input || typeof input !== "object") return null;
  const obj = input as Record<string, unknown>;
  if (hasForbiddenKeys(obj)) return null;

  const type = obj.type;
  if (type === "conversion") {
    return {
      type: "conversion",
      toolId: clampString(obj.toolId, 64),
      success: Boolean(obj.success),
      durationMs: Math.max(0, Math.round(Number(obj.durationMs) || 0)),
      inputFormat: clampString(obj.inputFormat, 32),
      outputFormat: clampString(obj.outputFormat, 32),
      sizeBucket: clampString(obj.sizeBucket, 32),
      engineId: obj.engineId ? clampString(obj.engineId, 64) : undefined,
      errorCode: obj.errorCode ? clampString(obj.errorCode, 64) : undefined,
    };
  }
  if (type === "client_error") {
    return {
      type: "client_error",
      surface: clampString(obj.surface, 64),
      code: obj.code ? clampString(obj.code, 64) : undefined,
    };
  }
  if (type === "auth_error") {
    const mode = obj.mode;
    return {
      type: "auth_error",
      code: clampString(obj.code, 64) || "auth_error",
      mode:
        mode === "sign-in" || mode === "sign-up" ? mode : undefined,
    };
  }
  if (type === "web_vital") {
    return {
      type: "web_vital",
      name: clampString(obj.name, 32),
      value: Number(obj.value) || 0,
      rating: obj.rating ? clampString(obj.rating, 16) : undefined,
    };
  }
  return null;
}
