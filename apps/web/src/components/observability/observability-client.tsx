"use client";

import { useEffect } from "react";
import { useReportWebVitals } from "next/web-vitals";
import { trackClientError, trackWebVital } from "@udc/analytics";

export function ObservabilityClient() {
  useReportWebVitals((metric) => {
    trackWebVital({
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
    });
  });

  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      trackClientError({
        surface: "window_error",
        code: event.error?.name?.slice(0, 64) || "ErrorEvent",
      });
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const name =
        reason instanceof Error
          ? reason.name
          : typeof reason === "string"
            ? "UnhandledRejection"
            : "UnknownRejection";
      trackClientError({
        surface: "unhandled_rejection",
        code: String(name).slice(0, 64),
      });
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
