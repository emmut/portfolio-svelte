import type { getProfile } from '$lib/payload.server';

export type Profile = Awaited<ReturnType<typeof getProfile>>;

export type GithubProfile = {
  viewer: {
    avatarUrl: string;
    login: string;
    bio: string;
  };
};
