import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig, type Access, type Field } from 'payload';
import sharp from 'sharp';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const { BLOB_READ_WRITE_TOKEN, DATABASE_URL, PAYLOAD_SECRET, VERCEL } = process.env;

if (VERCEL === '1' && (!PAYLOAD_SECRET || !DATABASE_URL || !BLOB_READ_WRITE_TOKEN)) {
  throw new Error('Set PAYLOAD_SECRET, DATABASE_URL and BLOB_READ_WRITE_TOKEN on the CMS project.');
}

const publicRead: Access = () => true;
const signedIn: Access = ({ req }) => Boolean(req.user);
const editableContent = { read: publicRead, create: signedIn, update: signedIn, delete: signedIn };

const media: Field = { name: 'asset', type: 'upload', relationTo: 'media' };
const image: Field = {
  name: 'image',
  type: 'group',
  fields: [
    media,
    { name: 'caption', type: 'text' },
    { name: 'attribution', type: 'text' },
    {
      name: 'position',
      type: 'group',
      fields: [
        { name: 'x', type: 'number', min: 0, max: 1 },
        { name: 'y', type: 'number', min: 0, max: 1 },
      ],
    },
  ],
};

export default buildConfig({
  secret: PAYLOAD_SECRET || '',
  routes: { api: '/api/payload' },
  admin: {
    user: 'users',
    importMap: { baseDir: here('.') },
  },
  graphQL: { disable: true },
  editor: lexicalEditor({
    features: ({ defaultFeatures }) =>
      defaultFeatures.filter(
        ({ key }) => !['align', 'indent', 'checklist', 'relationship', 'upload'].includes(key)
      ),
  }),
  sharp,
  db: postgresAdapter({
    pool: {
      connectionString: DATABASE_URL || 'postgresql://portfolio:portfolio@localhost:5432/portfolio',
    },
    push: false,
    migrationDir: here('./migrations'),
  }),
  plugins: [
    vercelBlobStorage({
      token: BLOB_READ_WRITE_TOKEN,
      collections: { media: true },
      alwaysInsertFields: true,
      clientUploads: true,
    }),
  ],
  typescript: { declare: false, outputFile: here('../../../packages/content/payload-types.ts') },
  collections: [
    {
      slug: 'users',
      auth: true,
      fields: [],
    },
    {
      slug: 'media',
      access: editableContent,
      admin: { useAsTitle: 'filename' },
      upload: {
        staticDir: resolve('data/media'),
        mimeTypes: ['image/*'],
      },
      fields: [
        { name: 'alt', type: 'text' },
        { name: 'sanityId', type: 'text', unique: true, admin: { hidden: true } },
      ],
    },
    {
      slug: 'projects',
      access: {
        ...editableContent,
        read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
      },
      versions: { drafts: true },
      admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', '_status'] },
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          validate: (value: string | null | undefined) =>
            Boolean(value && /^[^\s/?#%]+$/u.test(value) && value !== '.' && value !== '..') ||
            'Enter a single URL path segment.',
        },
        image,
        { name: 'excerpt', type: 'textarea' },
        { name: 'bio', type: 'richText' },
        { name: 'sanityId', type: 'text', unique: true, admin: { hidden: true } },
      ],
    },
    {
      slug: 'experience',
      access: editableContent,
      admin: { useAsTitle: 'title' },
      fields: [
        { name: 'title', type: 'text', required: true },
        image,
        { name: 'text', type: 'textarea' },
        { name: 'since', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
        { name: 'sanityId', type: 'text', unique: true, admin: { hidden: true } },
      ],
    },
  ],
  globals: [
    {
      slug: 'profile',
      access: { read: publicRead, update: signedIn },
      fields: [
        { name: 'name', type: 'text' },
        { name: 'avatar', type: 'upload', relationTo: 'media' },
        { name: 'bio', type: 'richText' },
      ],
    },
    {
      slug: 'about',
      access: { read: publicRead, update: signedIn },
      fields: [
        image,
        { name: 'about', type: 'richText' },
        { name: 'tools', type: 'relationship', relationTo: 'experience', hasMany: true },
      ],
    },
    {
      slug: 'site-settings',
      access: { read: publicRead, update: signedIn },
      fields: [
        { name: 'name', type: 'text' },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
});
