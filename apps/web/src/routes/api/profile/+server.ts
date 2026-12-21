import { getProfile } from '$lib/payload.server';
import { json, type RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ fetch }) => json(await getProfile(fetch));
