import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig, Forbidden, type Access, type Field } from 'payload';
import sharp from 'sharp';
import { adminBootstrapContext } from './admin-bootstrap-context';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const { BLOB_READ_WRITE_TOKEN, DATABASE_URL, PAYLOAD_SECRET, VERCEL } = process.env;

if (VERCEL === '1' && (!PAYLOAD_SECRET || !DATABASE_URL || !BLOB_READ_WRITE_TOKEN)) {
  throw new Error('Set PAYLOAD_SECRET, DATABASE_URL and BLOB_READ_WRITE_TOKEN on the CMS project.');
}

const publicRead: Access = () => true;
const signedIn: Access = ({ req }) => Boolean(req.user);
const editableContent = { read: publicRead, create: signedIn, update: signedIn, delete: signedIn };

function projectPreviewURL({ id }: Record<string, unknown>) {
  return typeof id === 'number' ? `/preview/projects/${id}` : null;
}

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
  endpoints: [
    {
      path: '/preview/projects/:id',
      method: 'get',
      handler: async (req) => {
        const headers = { 'Cache-Control': 'private, no-store' };
        const id = Number(req.routeParams?.id);
        if (!req.user || !Number.isSafeInteger(id) || id < 1) {
          return new Response(null, { status: 404, headers });
        }

        const project = await req.payload.findByID({
          collection: 'projects',
          id,
          draft: true,
          depth: 1,
          overrideAccess: false,
          disableErrors: true,
          req,
        });
        return project
          ? Response.json(project, { headers })
          : new Response(null, { status: 404, headers });
      },
    },
  ],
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
      hooks: {
        beforeOperation: [
          ({ operation, req }) => {
            // Payload's built-in first registration deliberately bypasses collection access.
            if (operation === 'create' && !req.user && !Reflect.get(req.context, adminBootstrapContext)) {
              throw new Forbidden(req.t);
            }
          },
        ],
      },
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
        read: ({ req }) => {
          if (req.user) return true;
          if (req.query.draft === true || req.query.draft === 'true') return false;
          return { _status: { equals: 'published' } };
        },
      },
      versions: { drafts: { autosave: true } },
      admin: {
        useAsTitle: 'title',
        defaultColumns: ['title', 'slug', '_status'],
        preview: projectPreviewURL,
        livePreview: {
          url: ({ data }) => projectPreviewURL(data),
          breakpoints: [
            { name: 'mobile', label: 'Mobile', width: 390, height: 844 },
            { name: 'desktop', label: 'Desktop', width: 1440, height: 900 },
          ],
        },
      },
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          admin: { description: 'The last part of the public URL, for example my-project.' },
          validate: (value: string | null | undefined) =>
            Boolean(value && /^[^\s/?#%]+$/u.test(value) && value !== '.' && value !== '..') ||
            'Enter a single URL path segment.',
        },
        image,
        {
          name: 'excerpt',
          type: 'textarea',
          admin: { description: 'A short summary for the project card on the portfolio homepage.' },
        },
        {
          name: 'bio',
          label: 'Project description',
          type: 'richText',
          admin: { description: 'The full text on the project page.' },
        },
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
