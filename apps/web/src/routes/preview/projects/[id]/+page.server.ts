import { getProjectPreview } from '#lib/payload.server.ts';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, depends, params, setHeaders }) => {
  depends('payload:project-preview');
  setHeaders({
    'cache-control': 'private, no-store',
    'content-security-policy': "frame-ancestors 'self'",
    'x-robots-tag': 'noindex, nofollow',
  });

  const token = cookies.get('payload-token');
  if (!token || !/^[1-9][0-9]*$/.test(params.id)) error(404, 'Project preview not found');

  const portfolio = await getProjectPreview(params.id, token);
  if (!portfolio) error(404, 'Project preview not found');
  return { portfolio };
};
