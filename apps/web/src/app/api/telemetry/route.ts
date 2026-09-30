import { parseTelemetryEvent } from "@udc/analytics";

const MAX_BODY_BYTES = 2048;

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return Response.json({ error: "Payload too large" }, { status: 413 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = parseTelemetryEvent(parsed);
  if (!event) {
    return Response.json({ error: "Invalid telemetry event" }, { status: 400 });
  }

  console.info(
    "[udc-telemetry]",
    JSON.stringify({
      ...event,
      ts: new Date().toISOString(),
    }),
  );

  return Response.json({ ok: true }, { status: 202 });
}
