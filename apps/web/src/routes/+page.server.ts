import { getProjects } from '#lib/payload.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
  portfolios: await getProjects(),
});
