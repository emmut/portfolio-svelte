import { json, error, type RequestHandler } from '@sveltejs/kit';

import { GITHUB_ACCESS_TOKEN } from '$app/env/private';
import { endpoint } from '#lib/config/default.ts';

export const GET = (async ({ fetch }) => {
  if (!GITHUB_ACCESS_TOKEN) return json(null, { status: 503 });

  try {
    const data = await fetch(endpoint, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${GITHUB_ACCESS_TOKEN}`,
      },
      body: JSON.stringify({
        query: `
          {
            viewer {
              login
              bio
              avatarUrl
            }
          }
        `,
      }),
    });

    return json((await data.json()).data);
  } catch {
    throw error(502, 'Invalid response from Github');
  }
}) satisfies RequestHandler;
