import { getProject } from '#lib/payload.server.ts';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const portfolio = await getProject(params.slug);
  if (!portfolio) error(404, 'Project not found');
  return { portfolio };
};
