import config from '@payload-config';
import { generatePageMetadata, RootPage } from '@payloadcms/next/views';
import { notFound } from 'next/navigation';
import { importMap } from '../importMap.js';

type PageProps = Parameters<typeof RootPage>[0];
type RouteProps = Pick<PageProps, 'params' | 'searchParams'>;

export const generateMetadata = (props: RouteProps) => generatePageMetadata({ config, ...props });

export default async function AdminPage(props: RouteProps) {
  const { segments } = await props.params;
  if (segments?.[0] === 'create-first-user') notFound();

  return RootPage({ config, importMap, ...props });
}
