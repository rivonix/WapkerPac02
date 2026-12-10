import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';
import { env } from '../app/lib/local-runtime';

export function getDb() {
  return drizzle(env.DB as unknown as Parameters<typeof drizzle>[0], { schema });
}
