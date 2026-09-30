export async function GET() {
  return Response.json(
    {
      status: "ok",
      service: "udc-web",
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
