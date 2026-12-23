const { DATABASE_URL, PAYLOAD_SECRET, VERCEL, VERCEL_ENV, VERCEL_GIT_COMMIT_SHA } = process.env;

if (VERCEL !== '1' || VERCEL_ENV !== 'production') {
  throw new Error('Run this migration build in the production Vercel project.');
}

if (!DATABASE_URL || !PAYLOAD_SECRET || !VERCEL_GIT_COMMIT_SHA) {
  throw new Error('DATABASE_URL, PAYLOAD_SECRET and VERCEL_GIT_COMMIT_SHA are required.');
}

const releaseUrl = new URL('https://cms.emmut.space/api/release');
releaseUrl.searchParams.set('expected', VERCEL_GIT_COMMIT_SHA);
const response = await fetch(releaseUrl, {
  redirect: 'error',
  signal: AbortSignal.timeout(10_000),
});

if (!response.ok || (await response.text()) !== VERCEL_GIT_COMMIT_SHA) {
  throw new Error('Deploy this commit with the normal build before running the migration build.');
}
