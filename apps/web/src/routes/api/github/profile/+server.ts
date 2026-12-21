import { json, error, type RequestHandler } from '@sveltejs/kit';

import { env } from '$env/dynamic/private';
import { endpoint } from '$lib/config/default';

export const GET = (async ({ fetch }) => {
  if (!env.GITHUB_ACCESS_TOKEN) return json(null, { status: 503 });

  try {
    const data = await fetch(endpoint, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.GITHUB_ACCESS_TOKEN}`,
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
  } catch (e) {
    throw error(502, 'Invalid response from Github');
  }
}) satisfies RequestHandler;
