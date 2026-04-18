import { Module } from '@nestjs/common';
import { createAppConfigModule } from '../../common/config/app-config.module';
import { CacheModule } from '../cache/cache.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ScraperModule } from '../scraper/scraper.module';
import { NifLookupProcessor } from './nif-lookup.processor';

@Module({
  imports: [createAppConfigModule(), CacheModule, PrismaModule, ScraperModule],
  providers: [NifLookupProcessor],
})
export class WorkerModule {}
