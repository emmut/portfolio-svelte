import { withPayload } from '@payloadcms/next/withPayload';
import { withMicrofrontends } from '@vercel/microfrontends/next/config';

export default withMicrofrontends(withPayload({}));
