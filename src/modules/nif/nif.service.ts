import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { RedisService } from '../cache/redis.service';
import { NifLookupQueueService } from '../queue/nif-lookup.queue.service';
import { normalizeNif } from '../../common/utils/nif.util';
import type { NifLookupOutcome } from './nif.types';

@Injectable()
export class NifService {
  constructor(
    private readonly redisService: RedisService,
    private readonly queueService: NifLookupQueueService,
    private readonly configService: ConfigService,
  ) {}

  async lookup(rawNif: string): Promise<NifLookupOutcome> {
    const nif = normalizeNif(rawNif);

    const cachedPayload = await this.redisService.getLookupPayload(nif);
    if (cachedPayload) {
      return {
        kind: 'success',
        payload: {
          ...cachedPayload,
          cached: true,
        },
      };
    }

    const { session } = await this.redisService.getOrCreateLookupSession(nif);

    if (session.status === 'pending') {
      try {
        await this.queueService.enqueueLookup(nif, session.sessionId);
      } catch (error) {
        throw new ServiceUnavailableException(
          error instanceof Error ? error.message : 'Unable to enqueue NIF lookup job',
        );
      }
    }

    const timeoutMs = this.configService.get<number>('LOOKUP_WAIT_TIMEOUT_MS', 15_000);
    const pollIntervalMs = this.configService.get<number>('LOOKUP_POLL_INTERVAL_MS', 500);
    const deadline = Date.now() + timeoutMs;

    while (Date.now() < deadline) {
      const currentCachedPayload = await this.redisService.getLookupPayload(nif);
      if (currentCachedPayload) {
        return {
          kind: 'success',
          payload: {
            ...currentCachedPayload,
            cached: false,
          },
        };
      }

      const sessionState = await this.redisService.getLookupSession(nif);
      if (sessionState) {
        if (sessionState.status === 'success' && sessionState.data) {
          await this.redisService.setLookupPayload(nif, sessionState.data);
          return {
            kind: 'success',
            payload: {
              ...sessionState.data,
              cached: false,
            },
          };
        }

        if (sessionState.status === 'not_found') {
          await this.redisService.deleteLookupSession(nif);
          throw new NotFoundException(sessionState.error ?? `NIF ${nif} não encontrado`);
        }

        if (sessionState.status === 'error') {
          await this.redisService.deleteLookupSession(nif);
          throw new ServiceUnavailableException(sessionState.error ?? 'Failed to process NIF lookup');
        }
      }

      await this.sleep(pollIntervalMs);
    }

    const finalCachedPayload = await this.redisService.getLookupPayload(nif);
    if (finalCachedPayload) {
      return {
        kind: 'success',
        payload: {
          ...finalCachedPayload,
          cached: false,
        },
      };
    }

    const finalSession = await this.redisService.getLookupSession(nif);
    if (!finalSession) {
      throw new ServiceUnavailableException('Lookup session expired before completion.');
    }

    if (finalSession.status === 'success' && finalSession.data) {
      await this.redisService.setLookupPayload(nif, finalSession.data);
      return {
        kind: 'success',
        payload: {
          ...finalSession.data,
          cached: false,
        },
      };
    }

    if (finalSession.status === 'not_found') {
      await this.redisService.deleteLookupSession(nif);
      throw new NotFoundException(finalSession.error ?? `NIF ${nif} não encontrado`);
    }

    if (finalSession.status === 'error') {
      await this.redisService.deleteLookupSession(nif);
      throw new ServiceUnavailableException(finalSession.error ?? 'Failed to process NIF lookup');
    }

    return {
      kind: 'pending',
      payload: {
        nif,
        status: 'processing',
        job_id: finalSession.sessionId || randomUUID(),
        retry_after_seconds: Math.max(1, Math.ceil(timeoutMs / 1000)),
        timestamp: new Date().toISOString(),
      },
    };
  }

  private async sleep(ms: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
}
