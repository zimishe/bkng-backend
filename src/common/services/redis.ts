import { createClient } from "redis";

export const redis = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
  // Fail right away when Redis is down instead of queueing commands (which would hang requests)
  disableOfflineQueue: true,
});

redis.on("error", (err) => console.error("Redis error:", err.message));

// Redis is only a cache: if it is unavailable, these helpers act as a cache miss
// and the callers simply fall back to the database.
export const cacheGet = async (key: string) => {
  try {
    const value = await redis.get(key);

    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

export const cacheSet = async (
  key: string,
  value: unknown,
  ttlSeconds: number,
) => {
  try {
    await redis.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch {}
};

export const cacheDel = async (keys: string[]) => {
  try {
    await redis.del(keys);
  } catch {}
};
