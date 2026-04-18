import { Module } from '@nestjs/common';
import { CacheModule } from '../cache/cache.module';
import { QueueModule } from '../queue/queue.module';
import { NifController } from './nif.controller';
import { NifService } from './nif.service';

@Module({
  imports: [CacheModule, QueueModule],
  controllers: [NifController],
  providers: [NifService],
  exports: [NifService],
})
export class NifModule {}
