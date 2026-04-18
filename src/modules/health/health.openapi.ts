import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ example: 'ok' })
  status!: 'ok';

  @ApiProperty({ example: '2026-04-17T00:00:00.000Z', format: 'date-time' })
  timestamp!: string;
}
