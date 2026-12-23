import type { getProjects } from '#lib/payload.server.ts';

export type Portfolio = Awaited<ReturnType<typeof getProjects>>[number];
