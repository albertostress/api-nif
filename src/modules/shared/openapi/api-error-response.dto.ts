import { ApiProperty } from '@nestjs/swagger';

export class ApiErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 503 })
  statusCode!: number;

  @ApiProperty({ example: 'Service Unavailable' })
  error!: string;

  @ApiProperty({ example: 'Failed to process NIF lookup' })
  message!: string;

  @ApiProperty({ example: '/v1/nif/000181960LA019' })
  path!: string;

  @ApiProperty({ example: '2026-04-17T00:00:00.000Z', format: 'date-time' })
  timestamp!: string;
}
