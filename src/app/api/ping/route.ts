// Tiny public health check for the always-on home site (landing/), which polls it
// while Render wakes this server up. CORS is open because it returns nothing private.
// With ?api=1 it also asks the backend's /health (whose CORS does not allow the home
// site), so one request tells the home site whether both servers are awake.
const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-store"
};

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

async function apiAwake(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/health`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  if (!new URL(request.url).searchParams.has("api")) {
    return new Response("ok", { headers: { ...HEADERS, "Content-Type": "text/plain; charset=utf-8" } });
  }
  return Response.json({ web: true, api: await apiAwake() }, { headers: HEADERS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { ...HEADERS, "Access-Control-Allow-Methods": "GET, OPTIONS" } });
}
