import 'server-only';
import axios from 'axios';
import type { NextRequest } from 'next/server';
import { getEnv } from '@/core/config/env';

/** Axios instance for route handlers → NestJS. API_URL is server-only (no NEXT_PUBLIC_). */
export const serverApi = axios.create({
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

serverApi.interceptors.request.use((config) => {
  config.baseURL = getEnv().API_URL;
  return config;
});

/** Request body as JSON; an empty or malformed body becomes {} and is rejected by NestJS validation. */
export async function readJsonBody(request: NextRequest): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return {};
  }
}
