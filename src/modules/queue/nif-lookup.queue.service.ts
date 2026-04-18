import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { createBullMqRedisClient } from '../../common/config/redis';
import { NIF_LOOKUP_QUEUE_NAME } from '../../common/constants/nif.constants';
import type { NifLookupJobData, NifLookupJobDescriptor } from '../../common/types/nif';

@Injectable()
export class NifLookupQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NifLookupQueueService.name);
  private readonly queue: Queue<NifLookupJobData>;

  constructor(private readonly configService: ConfigService) {
    this.queue = new Queue<NifLookupJobData>(NIF_LOOKUP_QUEUE_NAME, {
      connection: createBullMqRedisClient(configService),
      defaultJobOptions: {
        attempts: 1,
        removeOnComplete: true,
        removeOnFail: true,
      },
    });
  }

  async onModuleInit(): Promise<void> {
    await this.queue.waitUntilReady();
    this.logger.log(`BullMQ queue ready: ${NIF_LOOKUP_QUEUE_NAME}`);
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue.close();
  }

  async enqueueLookup(nif: string, sessionId: string): Promise<NifLookupJobDescriptor> {
    const jobId = `nif:${nif}:${sessionId}`;
    await this.queue.add(
      'lookup',
      {
        nif,
        sessionId,
        requestedAt: new Date().toISOString(),
      },
      {
        jobId,
      },
    );

    return { jobId, sessionId };
  }
}
