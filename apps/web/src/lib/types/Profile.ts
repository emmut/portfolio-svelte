import type { getProfile } from '#lib/payload.server.ts';

export type Profile = Awaited<ReturnType<typeof getProfile>>;

export type GithubProfile = {
  viewer: {
    avatarUrl: string;
    login: string;
    bio: string;
  };
};
