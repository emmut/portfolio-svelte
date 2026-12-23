import type { getProjects } from '$lib/payload.server';

export type Portfolio = Awaited<ReturnType<typeof getProjects>>[number];
