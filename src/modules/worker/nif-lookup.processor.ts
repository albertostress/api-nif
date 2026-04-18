import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Job, Worker } from 'bullmq';
import { createBullMqRedisClient } from '../../common/config/redis';
import { NIF_LOOKUP_QUEUE_NAME } from '../../common/constants/nif.constants';
import type { NifLookupJobData, NifLookupPayload, NifLookupSession } from '../../common/types/nif';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../cache/redis.service';
import { ScraperService } from '../scraper/scraper.service';
import { NifNotFoundError, ScraperParseError, ScraperRequestError } from '../scraper/scraper.errors';

@Injectable()
export class NifLookupProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NifLookupProcessor.name);
  private readonly workerConcurrency: number;
  private worker?: Worker<NifLookupJobData, NifLookupPayload>;

  constructor(
    private readonly configService: ConfigService,
    private readonly scraperService: ScraperService,
    private readonly redisService: RedisService,
    private readonly prismaService: PrismaService,
  ) {
    this.workerConcurrency = this.configService.get<number>('WORKER_CONCURRENCY', 5);
  }

  async onModuleInit(): Promise<void> {
    this.worker = new Worker<NifLookupJobData, NifLookupPayload>(
      NIF_LOOKUP_QUEUE_NAME,
      async (job) => this.process(job),
      {
        connection: createBullMqRedisClient(this.configService),
        concurrency: Math.max(1, this.workerConcurrency),
      },
    );

    this.worker.on('completed', (job) => {
      this.logger.log(`Completed lookup job ${job.id}`);
    });

    this.worker.on('failed', (job, error) => {
      this.logger.error(`Failed lookup job ${job?.id ?? 'unknown'}: ${error?.message ?? 'unknown error'}`);
    });

    await this.worker.waitUntilReady();
    this.logger.log(`BullMQ worker ready: ${NIF_LOOKUP_QUEUE_NAME}`);
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close();
  }

  private async process(job: Job<NifLookupJobData, NifLookupPayload>): Promise<NifLookupPayload> {
    const { nif, sessionId } = job.data;
    const now = new Date().toISOString();

    this.logger.log(`Processing NIF ${nif} with session ${sessionId}`);

    try {
      const { payload, rawHtml } = await this.scraperService.scrape(nif);
      const normalizedPayload: NifLookupPayload = {
        ...payload,
        timestamp: payload.timestamp || now,
      };

      await this.prismaService.nifRecord.upsert({
        where: { nif: normalizedPayload.nif },
        create: {
          nif: normalizedPayload.nif,
          nome: normalizedPayload.nome,
          tipo: normalizedPayload.tipo,
          estado: normalizedPayload.estado,
          inadimplente: normalizedPayload.inadimplente,
          regime_iva: normalizedPayload.regime_iva,
          residencia: normalizedPayload.residencia,
          raw_html: rawHtml,
        },
        update: {
          nome: normalizedPayload.nome,
          tipo: normalizedPayload.tipo,
          estado: normalizedPayload.estado,
          inadimplente: normalizedPayload.inadimplente,
          regime_iva: normalizedPayload.regime_iva,
          residencia: normalizedPayload.residencia,
          raw_html: rawHtml,
        },
      });

      await this.redisService.setLookupPayload(normalizedPayload.nif, normalizedPayload);
      await this.updateSession(nif, sessionId, {
        nif,
        sessionId,
        status: 'success',
        data: normalizedPayload,
        updatedAt: now,
      });

      return normalizedPayload;
    } catch (error) {
      const sessionStatus = this.sessionStatusFromError(error);

      await this.updateSession(nif, sessionId, {
        nif,
        sessionId,
        status: sessionStatus.status,
        error: sessionStatus.error,
        updatedAt: now,
      });

      throw error;
    }
  }

  private async updateSession(
    nif: string,
    sessionId: string,
    nextSession: NifLookupSession,
  ): Promise<void> {
    const current = await this.redisService.getLookupSession(nif);
    if (current && current.sessionId === sessionId) {
      await this.redisService.setLookupSession(nif, nextSession);
    }
  }

  private sessionStatusFromError(error: unknown): { status: NifLookupSession['status']; error: string } {
    if (error instanceof NifNotFoundError) {
      return { status: 'not_found', error: error.message };
    }

    if (error instanceof ScraperParseError) {
      return { status: 'error', error: error.message };
    }

    if (error instanceof ScraperRequestError) {
      return { status: 'error', error: error.message };
    }

    return {
      status: 'error',
      error: error instanceof Error ? error.message : 'Unexpected scraper failure',
    };
  }
}
