import { env } from '$env/dynamic/private';
import { endpoint } from '$lib/config/default';
import { error, json, type RequestHandler } from '@sveltejs/kit';

export const GET = (async ({ fetch }) => {
  if (!env.GITHUB_ACCESS_TOKEN) return json(null, { status: 503 });

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.GITHUB_ACCESS_TOKEN}`,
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
  } catch (e) {
    throw error(502, 'Invalid response from Github');
  }
}) satisfies RequestHandler;
