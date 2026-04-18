import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { randomUUID } from 'node:crypto';
import { createRedisClient } from '../../common/config/redis';
import { NIF_LOOKUP_CACHE_PREFIX, NIF_LOOKUP_SESSION_PREFIX } from '../../common/constants/nif.constants';
import type { NifLookupPayload, NifLookupSession } from '../../common/types/nif';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis;
  private readonly cacheTtlSeconds: number;
  private readonly sessionTtlSeconds: number;

  constructor(private readonly configService: ConfigService) {
    this.client = createRedisClient(configService);
    this.cacheTtlSeconds = configService.get<number>('CACHE_TTL_SECONDS', 86_400);
    this.sessionTtlSeconds = configService.get<number>('LOOKUP_SESSION_TTL_SECONDS', 900);
  }

  async onModuleInit(): Promise<void> {
    if (this.client.status === 'wait') {
      await this.client.connect();
      this.logger.log('Redis client connected');
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client.status !== 'end') {
      await this.client.quit();
    }
  }

  private cacheKey(nif: string): string {
    return `${NIF_LOOKUP_CACHE_PREFIX}:${nif}`;
  }

  private sessionKey(nif: string): string {
    return `${NIF_LOOKUP_SESSION_PREFIX}:${nif}`;
  }

  async ping(): Promise<string> {
    return this.client.ping();
  }

  async getLookupPayload(nif: string): Promise<NifLookupPayload | null> {
    return this.getJson<NifLookupPayload>(this.cacheKey(nif));
  }

  async setLookupPayload(
    nif: string,
    payload: NifLookupPayload,
    ttlSeconds: number = this.cacheTtlSeconds,
  ): Promise<void> {
    await this.setJson(this.cacheKey(nif), payload, ttlSeconds);
  }

  async getLookupSession(nif: string): Promise<NifLookupSession | null> {
    return this.getJson<NifLookupSession>(this.sessionKey(nif));
  }

  async setLookupSession(
    nif: string,
    session: NifLookupSession,
    ttlSeconds: number = this.sessionTtlSeconds,
  ): Promise<void> {
    await this.setJson(this.sessionKey(nif), session, ttlSeconds);
  }

  async getOrCreateLookupSession(nif: string): Promise<{ session: NifLookupSession; created: boolean }> {
    const current = await this.getLookupSession(nif);
    if (current) {
      if (current.status === 'pending') {
        await this.setLookupSession(nif, current);
      }
      return { session: current, created: false };
    }

    const session: NifLookupSession = {
      nif,
      sessionId: randomUUID(),
      status: 'pending',
      updatedAt: new Date().toISOString(),
    };

    const result = await this.client.set(
      this.sessionKey(nif),
      JSON.stringify(session),
      'EX',
      this.sessionTtlSeconds,
      'NX',
    );

    if (result === 'OK') {
      return { session, created: true };
    }

    const existing = await this.getLookupSession(nif);
    if (existing) {
      return { session: existing, created: false };
    }

    return { session, created: true };
  }

  async deleteLookupSession(nif: string): Promise<number> {
    return this.client.del(this.sessionKey(nif));
  }

  private async setJson(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  }

  private async getJson<T>(key: string): Promise<T | null> {
    const raw = await this.client.get(key);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      this.logger.warn(`Failed to parse cached JSON payload for key ${key}`);
      return null;
    }
  }
}
