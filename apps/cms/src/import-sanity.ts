import { access, readFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { getPayload, type Payload } from 'payload';
import type { Project } from '@portfolio/content';
import config from './payload.config';

type Reference = { _ref: string };

type SanityImage = {
  asset?: Reference;
  caption?: string;
  attribution?: string;
  hotspot?: { x: number; y: number };
};

type PortableBlock = {
  _type: string;
  style?: string;
  listItem?: string;
  children?: { _type: string; text: string; marks?: string[] }[];
  markDefs?: { _key: string; _type: string; href: string; newWindow?: boolean }[];
};

type SanityDocument = {
  _id: string;
  _type: string;
  _createdAt?: string;
  title?: string;
  slug?: { current: string };
  name?: string;
  avatar?: SanityImage;
  image?: SanityImage;
  bio?: PortableBlock[];
  about?: PortableBlock[];
  tools?: Reference[];
  excerpt?: string;
  text?: string;
  since?: string;
  description?: string;
  originalFilename?: string;
  altText?: string;
  url?: string;
};

type LexicalNode = NonNullable<Project['bio']>['root']['children'][number];
const formats = new Map([
  ['strong', 1],
  ['em', 2],
  ['strike-through', 4],
  ['underline', 8],
  ['code', 16],
]);
const element = { version: 1, direction: null, format: '', indent: 0 } as const;

function richText(blocks: PortableBlock[] | undefined, documentId: string): Project['bio'] {
  if (!blocks?.length) return null;

  const children = blocks.map((block): LexicalNode => {
    if (block._type !== 'block' || block.listItem) {
      throw new Error(`Unsupported Portable Text block in ${documentId}`);
    }

    const spans = (block.children ?? []).map((span): LexicalNode => {
      if (span._type !== 'span') throw new Error(`Unsupported inline block in ${documentId}`);

      let format = 0;
      const link = block.markDefs?.find((mark) => span.marks?.includes(mark._key));

      for (const mark of span.marks ?? []) {
        const bit = formats.get(mark);
        if (bit) format |= bit;
        else if (mark !== link?._key || link._type !== 'link') {
          throw new Error(`Unsupported Portable Text mark ${mark} in ${documentId}`);
        }
      }

      const text = {
        type: 'text',
        version: 1,
        text: span.text,
        format,
        detail: 0,
        mode: 'normal',
        style: '',
      };
      if (!link) return text;

      return {
        ...element,
        type: 'link',
        fields: { linkType: 'custom', url: link.href, newTab: link.newWindow ?? false },
        children: [text],
      };
    });

    const style = block.style ?? 'normal';
    if (/^h[1-6]$/.test(style)) {
      return { ...element, type: 'heading', tag: style, children: spans };
    }
    if (style === 'blockquote') return { ...element, type: 'quote', children: spans };
    if (style !== 'normal')
      throw new Error(`Unsupported Portable Text style ${style} in ${documentId}`);
    return { ...element, type: 'paragraph', textFormat: 0, textStyle: '', children: spans };
  });

  return { root: { ...element, type: 'root', children } };
}

async function findAsset(folder: string, asset: SanityDocument | undefined, id: string) {
  const match = /^image-([a-z0-9]+-\d+x\d+)-([a-z0-9]+)$/i.exec(id);
  if (!match) throw new Error(`Invalid Sanity image reference ${id}`);

  const filename = `${match[1]}.${match[2]}`;
  const candidates = [filename, id, `${id}.${match[2]}`];
  if (asset?.url) candidates.push(basename(new URL(asset.url).pathname));
  if (asset?.originalFilename) candidates.push(basename(asset.originalFilename));

  for (const name of candidates) {
    const file = join(folder, 'images', name);
    if (
      await access(file).then(
        () => true,
        () => false
      )
    )
      return file;
  }

  throw new Error(`Missing Sanity image ${filename} under ${join(folder, 'images')}`);
}

async function importContent(payload: Payload, folder: string, documents: SanityDocument[]) {
  const ids = new Map(documents.map((doc) => [doc._id, doc]));
  const mediaIds = new Map<string, number>();
  const experienceIds = new Map<string, number>();
  const text = new Map(documents.map((doc) => [doc._id, richText(doc.bio ?? doc.about, doc._id)]));

  async function media(image?: SanityImage) {
    const sanityId = image?.asset?._ref;
    if (!sanityId) return null;

    const imported = mediaIds.get(sanityId);
    if (imported !== undefined) return imported;

    const {
      docs: [existing],
    } = await payload.find({
      collection: 'media',
      where: { sanityId: { equals: sanityId } },
      limit: 1,
    });
    const asset = ids.get(sanityId);
    const record =
      existing ??
      (await payload.create({
        collection: 'media',
        data: { sanityId, alt: asset?.altText },
        filePath: await findAsset(folder, asset, sanityId),
      }));
    mediaIds.set(sanityId, record.id);
    return record.id;
  }

  async function image(source?: SanityImage) {
    return {
      asset: await media(source),
      caption: source?.caption ?? null,
      attribution: source?.attribution ?? null,
      position: { x: source?.hotspot?.x ?? null, y: source?.hotspot?.y ?? null },
    };
  }

  for (const doc of documents.filter(({ _type }) => _type === 'experience')) {
    const {
      docs: [existing],
    } = await payload.find({
      collection: 'experience',
      where: { sanityId: { equals: doc._id } },
      limit: 1,
    });
    const data = {
      sanityId: doc._id,
      title: doc.title || doc._id,
      image: await image(doc.image),
      text: doc.text ?? null,
      since: doc.since ? new Date(doc.since).toISOString() : null,
    };
    const record = existing
      ? await payload.update({ collection: 'experience', id: existing.id, data })
      : await payload.create({ collection: 'experience', data });
    experienceIds.set(doc._id, record.id);
  }

  // Older projects are inserted first so the frontend keeps its newest-first ordering.
  const projects = documents.filter(({ _type }) => _type === 'portfolio');
  projects.sort((a, b) => (a._createdAt ?? '').localeCompare(b._createdAt ?? ''));
  for (const doc of projects) {
    if (!doc.slug?.current) throw new Error(`Missing slug for ${doc._id}`);
    const {
      docs: [existing],
    } = await payload.find({
      collection: 'projects',
      where: { sanityId: { equals: doc._id } },
      limit: 1,
    });
    const data = {
      sanityId: doc._id,
      title: doc.title || doc.slug.current,
      slug: doc.slug.current,
      image: await image(doc.image),
      excerpt: doc.excerpt ?? null,
      bio: text.get(doc._id),
      _status: 'published' as const,
    };
    if (existing) await payload.update({ collection: 'projects', id: existing.id, data });
    else await payload.create({ collection: 'projects', data });
  }

  const singleton = (type: string) => ids.get(type) ?? documents.find((doc) => doc._type === type);

  const profile = singleton('profile');
  if (profile) {
    await payload.updateGlobal({
      slug: 'profile',
      data: {
        name: profile.name ?? null,
        bio: text.get(profile._id),
        avatar: await media(profile.avatar),
      },
    });
  }

  const about = singleton('about');
  if (about) {
    const tools = (about.tools ?? []).map(({ _ref }) => {
      const id = experienceIds.get(_ref);
      if (id === undefined) throw new Error(`Missing experience document ${_ref}`);
      return id;
    });
    await payload.updateGlobal({
      slug: 'about',
      data: { image: await image(about.image), about: text.get(about._id), tools },
    });
  }

  const settings = singleton('siteSettings');
  if (settings) {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { name: settings.name ?? null, description: settings.description ?? null },
    });
  }

  payload.logger.info(
    `Imported ${projects.length} projects, ${experienceIds.size} experiences and ${mediaIds.size} images.`
  );
}

const directory = process.env.SANITY_EXPORT_DIR;
if (!directory)
  throw new Error('Set SANITY_EXPORT_DIR to the absolute path of the extracted Sanity export.');

const folder = resolve(directory);
const ndjson = await readFile(join(folder, 'data.ndjson'), 'utf8');
const documents = ndjson
  .split(/\r?\n/)
  .filter((line) => line.trim())
  .map((line) => JSON.parse(line) as SanityDocument)
  .filter((doc) => !doc._id.startsWith('drafts.') && !doc._id.startsWith('versions.'));
const payload = await getPayload({ config });
try {
  await importContent(payload, folder, documents);
} finally {
  await payload.destroy();
}
