import { describe, expect, it } from "vitest";
import { parseTelemetryEvent } from "./telemetry-types.js";

describe("parseTelemetryEvent", () => {
  it("accepts conversion events without forbidden fields", () => {
    const event = parseTelemetryEvent({
      type: "conversion",
      toolId: "merge-pdf",
      success: true,
      durationMs: 120,
      inputFormat: "pdf",
      outputFormat: "pdf",
      sizeBucket: "small",
    });
    expect(event?.type).toBe("conversion");
  });

  it("rejects forbidden keys", () => {
    expect(
      parseTelemetryEvent({
        type: "conversion",
        toolId: "x",
        filename: "secret.pdf",
        success: true,
        durationMs: 1,
        inputFormat: "pdf",
        outputFormat: "pdf",
        sizeBucket: "tiny",
      }),
    ).toBeNull();
  });

  it("accepts auth_error without message body", () => {
    const event = parseTelemetryEvent({
      type: "auth_error",
      code: "invalid_credentials",
      mode: "sign-in",
    });
    expect(event).toEqual({
      type: "auth_error",
      code: "invalid_credentials",
      mode: "sign-in",
    });
  });
});
