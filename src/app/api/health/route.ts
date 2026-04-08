export const runtime = "edge";

export async function GET() {
  return Response.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.VERSION || '1.0.0'
  });
}
