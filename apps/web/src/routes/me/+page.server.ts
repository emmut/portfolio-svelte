import { getAbout } from '#lib/payload.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => getAbout();
