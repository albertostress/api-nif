import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';

export function getRedisUrl(configService: ConfigService): string {
  return configService.get<string>('REDIS_URL', 'redis://localhost:6379');
}

export function createRedisClient(configService: ConfigService): Redis {
  return new Redis(getRedisUrl(configService), {
    lazyConnect: true,
    enableReadyCheck: true,
    maxRetriesPerRequest: null,
  });
}

export function createBullMqRedisClient(configService: ConfigService): Redis {
  return new Redis(getRedisUrl(configService), {
    lazyConnect: true,
    enableReadyCheck: false,
    maxRetriesPerRequest: null,
  });
}
