import { GITHUB_ACCESS_TOKEN } from '$app/env/private';
import { endpoint } from '#lib/config/default.ts';
import { error, json, type RequestHandler } from '@sveltejs/kit';

export const GET = (async ({ fetch }) => {
  if (!GITHUB_ACCESS_TOKEN) return json(null, { status: 503 });

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${GITHUB_ACCESS_TOKEN}`,
      },
      body: JSON.stringify({
        query: `
          {
            viewer {
              login
              pinnedItems(first: 10) {
                nodes {
                  ... on Repository {
                    id
                    name
                    description
                    nameWithOwner
                    url
                    primaryLanguage {
                      name
                      color
                    }
                  }
                }
              }
            }
            user(login: "emmut") {
              id
            }
          }
        `,
      }),
    });

    return json((await response.json()).data);
  } catch {
    throw error(502, 'Invalid response from Github');
  }
}) satisfies RequestHandler;
