import { getAbout } from '$lib/payload.server';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ fetch }) => getAbout(fetch);
