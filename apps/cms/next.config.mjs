import { withPayload } from '@payloadcms/next/withPayload';

export default withPayload({
  experimental: {
    serverActions: {
      allowedOrigins: ['www.emmut.space'],
    },
  },
});
