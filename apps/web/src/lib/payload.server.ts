import { PAYLOAD_URL } from '$app/env/private';
import { error } from '@sveltejs/kit';
import type { About, Experience, Media, Profile, Project, SiteSetting } from '@portfolio/content';

function payloadUrl(path: string) {
  return new URL(path, PAYLOAD_URL || 'http://localhost:3001');
}

async function read<T>(path: string, query: Record<string, string> = {}) {
  try {
    const url = payloadUrl(`/api/payload/${path}`);
    url.search = new URLSearchParams(query).toString();
    // Go through Vercel's router even when the API shares the SvelteKit origin.
    const response = await fetch(url, { headers: { accept: 'application/json' } });
    if (!response.ok) throw new Error(`Payload returned HTTP ${response.status}`);
    return (await response.json()) as T;
  } catch (cause) {
    console.error(`Could not read ${path} from Payload`, cause);
    error(503, 'Could not load portfolio content');
  }
}

function media(asset?: number | Media | null) {
  if (typeof asset !== 'object' || !asset?.url) return null;
  return { src: payloadUrl(asset.url).href, alt: asset.alt ?? '' };
}

function image(image?: Project['image']) {
  const asset = media(image?.asset);
  if (!asset) return null;
  return {
    ...asset,
    alt: image?.caption ?? asset.alt,
    position: image?.position,
  };
}

function project(doc: Project) {
  return { ...doc, image: image(doc.image) };
}

export async function getProjects() {
  const result = await read<{ docs: Project[] }>('projects', {
    depth: '1',
    pagination: 'false',
    sort: '-createdAt',
    'select[title]': 'true',
    'select[slug]': 'true',
    'select[excerpt]': 'true',
    'select[image]': 'true',
  });
  return result.docs.map(project);
}

export async function getProject(slug: string) {
  const { docs } = await read<{ docs: Project[] }>('projects', {
    depth: '1',
    limit: '1',
    'where[slug][equals]': slug,
  });
  return docs[0] ? project(docs[0]) : null;
}

export async function getProjectPreview(id: string, token: string) {
  const url = payloadUrl(`/api/payload/preview/projects/${id}`);
  const response = await fetch(url, {
    headers: { accept: 'application/json', authorization: `JWT ${token}` },
    cache: 'no-store',
    redirect: 'error',
  }).catch(() => error(503, 'Could not load the project preview'));

  if (response.status === 404 || response.status === 401 || response.status === 403) {
    return null;
  }
  if (!response.ok) error(503, 'Could not load the project preview');
  return project((await response.json()) as Project);
}

export async function getProfile() {
  const { avatar, bio, name } = await read<Profile>('globals/profile', { depth: '1' });
  return { avatar: media(avatar)?.src ?? '', bio, name };
}

export function getSiteSettings() {
  return read<SiteSetting>('globals/site-settings', { depth: '0' });
}

export async function getAbout() {
  const about = await read<About>('globals/about', { depth: '2' });
  return {
    about: about.about,
    image: image(about.image),
    tools: (about.tools ?? [])
      .filter((tool): tool is Experience => typeof tool === 'object' && tool !== null)
      .map((tool) => ({ ...tool, image: image(tool.image), since: tool.since?.slice(0, 10) })),
  };
}
