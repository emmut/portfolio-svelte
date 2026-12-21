import { getProject } from '$lib/payload.server';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, params }) => {
  const portfolio = await getProject(fetch, params.slug);
  if (!portfolio) error(404, 'Project not found');
  return { portfolio };
};
