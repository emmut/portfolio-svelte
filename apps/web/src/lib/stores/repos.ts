import type { RepoStore } from '#lib/types/Repos.ts';
import { writable } from 'svelte/store';

export const repos = writable<RepoStore>([]);
