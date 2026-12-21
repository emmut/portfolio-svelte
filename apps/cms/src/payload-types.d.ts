import type { Config } from '@portfolio/content';

declare module 'payload' {
  export interface GeneratedTypes extends Config {}
}
