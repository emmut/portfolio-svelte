export function GET() {
  const revision = process.env.VERCEL_GIT_COMMIT_SHA;

  return new Response(revision ?? null, {
    status: revision ? 200 : 503,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
