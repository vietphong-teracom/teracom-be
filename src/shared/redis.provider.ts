import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export const REDIS_CLIENT = 'REDIS_CLIENT';

export const redisProvider = {
  provide: REDIS_CLIENT,
  useFactory: (config: ConfigService): Redis => {
    const client = new Redis({
      host: config.get<string>('REDIS_HOST', 'localhost'),
      port: config.get<number>('REDIS_PORT', 6379),
      password: config.get<string>('REDIS_PASSWORD') || undefined,
      lazyConnect: true,
      maxRetriesPerRequest: null,
      enableOfflineQueue: false,
      retryStrategy: (times) => Math.min(times * 500, 10000), // tối đa retry mỗi 10s
    });

    // Bắt lỗi kết nối — không để unhandled error làm crash process
    client.on('error', () => {
      // Lỗi Redis được handle gracefully trong từng service (try/catch)
    });

    return client;
  },
  inject: [ConfigService],
};
