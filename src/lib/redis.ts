import { Redis } from '@upstash/redis';

// Initialize and export a single connection instance using your cloud variables.
// These credentials are read directly from your hidden root `.env` file.
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});