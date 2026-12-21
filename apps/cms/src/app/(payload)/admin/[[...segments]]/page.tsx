import config from '@payload-config';
import { generatePageMetadata, RootPage } from '@payloadcms/next/views';
import { importMap } from '../importMap.js';

type PageProps = Parameters<typeof RootPage>[0];
type RouteProps = Pick<PageProps, 'params' | 'searchParams'>;

export const generateMetadata = (props: RouteProps) => generatePageMetadata({ config, ...props });

export default function AdminPage(props: RouteProps) {
  return RootPage({ config, importMap, ...props });
}
