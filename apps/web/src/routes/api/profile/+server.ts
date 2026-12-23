import { getProfile } from '#lib/payload.server.ts';
import { json, type RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = async () => json(await getProfile());
