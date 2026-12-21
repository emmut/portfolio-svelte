import { env } from '$env/dynamic/private';
import { error } from '@sveltejs/kit';
import type { About, Experience, Media, Profile, Project, SiteSetting } from '@portfolio/content';

function payloadUrl(path: string) {
  return new URL(path, env.PAYLOAD_URL || 'http://localhost:3001');
}

async function read<T>(fetcher: typeof fetch, path: string, query: Record<string, string> = {}) {
  const url = payloadUrl(`/api/${path}`);
  url.search = new URLSearchParams(query).toString();

  try {
    const response = await fetcher(url, { headers: { accept: 'application/json' } });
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

export async function getProjects(fetcher: typeof fetch) {
  const result = await read<{ docs: Project[] }>(fetcher, 'projects', {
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

export async function getProject(fetcher: typeof fetch, slug: string) {
  const { docs } = await read<{ docs: Project[] }>(fetcher, 'projects', {
    depth: '1',
    limit: '1',
    'where[slug][equals]': slug,
  });
  return docs[0] ? project(docs[0]) : null;
}

export async function getProfile(fetcher: typeof fetch) {
  const { avatar, bio, name } = await read<Profile>(fetcher, 'globals/profile', { depth: '1' });
  return { avatar: media(avatar)?.src ?? '', bio, name };
}

export function getSiteSettings(fetcher: typeof fetch) {
  return read<SiteSetting>(fetcher, 'globals/site-settings', { depth: '0' });
}

export async function getAbout(fetcher: typeof fetch) {
  const about = await read<About>(fetcher, 'globals/about', { depth: '2' });
  return {
    about: about.about,
    image: image(about.image),
    tools: (about.tools ?? [])
      .filter((tool): tool is Experience => typeof tool === 'object' && tool !== null)
      .map((tool) => ({ ...tool, image: image(tool.image), since: tool.since?.slice(0, 10) })),
  };
}
