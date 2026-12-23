import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
  GITHUB_ACCESS_TOKEN: { schema: (value) => value },
  PAYLOAD_URL: { schema: (value) => value },
});
