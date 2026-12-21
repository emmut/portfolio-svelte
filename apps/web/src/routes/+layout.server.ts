import { getProfile, getSiteSettings } from '$lib/payload.server';
import type { GithubProfile } from '$lib/types/Profile';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ fetch, url }) => {
  const github = async (): Promise<GithubProfile | null> => {
    if (url.pathname !== '/repos') return null;
    const response = await fetch('/api/github/profile');
    return response.ok ? response.json() : null;
  };

  const [githubProfile, profile, siteMeta] = await Promise.all([
    github(),
    getProfile(fetch),
    getSiteSettings(fetch),
  ]);
  return { githubProfile, profile, siteMeta };
};
