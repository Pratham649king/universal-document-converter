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

let enabled =
  typeof process !== "undefined" &&
  process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";

export function setAnalyticsEnabled(value: boolean): void {
  enabled = value;
}

export function trackConversion(event: ConversionAnalyticsEvent): void {
  if (!enabled) return;
  // Privacy-safe: no filenames, no content
  if (typeof window !== "undefined" && "navigator" in window) {
    const dnt = window.navigator.doNotTrack === "1";
    if (dnt) return;
  }
  // Placeholder for future privacy-conscious provider
  if (process.env.NODE_ENV === "development") {
    console.debug("[udc-analytics]", event);
  }
}
