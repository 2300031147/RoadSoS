const Redis = require('ioredis');

let redis;

try {
  redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy(times) {
      if (times > 3) {
        console.warn('⚠ Redis connection failed after 3 retries. Running without cache.');
        return null; // stop retrying
      }
      return Math.min(times * 200, 2000);
    },
  });

  redis.on('connect', () => console.log('🔴 Redis connected'));
  redis.on('error', (err) => console.error('Redis error:', err.message));
} catch (err) {
  console.warn('⚠ Redis not available. Running without cache.');
  // Create a mock redis that does nothing
  redis = {
    get: async () => null,
    set: async () => 'OK',
    setex: async () => 'OK',
    del: async () => 0,
    exists: async () => 0,
    expire: async () => 0,
    quit: async () => {},
  };
}

module.exports = redis;
