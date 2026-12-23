import { withPayload } from '@payloadcms/next/withPayload';

export default withPayload({
  async redirects() {
    return [{ source: '/', destination: '/admin', permanent: false }];
  },
  experimental: {
    serverActions: {
      allowedOrigins: ['www.emmut.space'],
    },
  },
});
