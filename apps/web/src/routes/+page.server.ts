import { getProjects } from '$lib/payload.server';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
  portfolios: await getProjects(),
});
