import { DynamicModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './env.validation';

export function createAppConfigModule(): Promise<DynamicModule> {
  return ConfigModule.forRoot({
    isGlobal: true,
    cache: true,
    expandVariables: true,
    envFilePath: ['.env.local', '.env'],
    validate: validateEnv,
  });
}
