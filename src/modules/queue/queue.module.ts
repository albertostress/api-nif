import { Module } from '@nestjs/common';
import { NifLookupQueueService } from './nif-lookup.queue.service';

@Module({
  providers: [NifLookupQueueService],
  exports: [NifLookupQueueService],
})
export class QueueModule {}
