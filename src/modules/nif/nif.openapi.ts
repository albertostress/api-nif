import { ApiProperty } from '@nestjs/swagger';

export class NifLookupResponseDto {
  @ApiProperty({ example: '000181960LA019' })
  nif!: string;

  @ApiProperty({ example: 'VICTOR RODRIGO FREIRE DE OLIVEIRA' })
  nome!: string;

  @ApiProperty({ example: 'SINGULAR' })
  tipo!: string;

  @ApiProperty({ example: 'Activo' })
  estado!: string;

  @ApiProperty({ example: 'Não' })
  inadimplente!: string;

  @ApiProperty({ example: 'Sem actividade em IVA (Não factura IVA)' })
  regime_iva!: string;

  @ApiProperty({ example: 'Residente Fiscal' })
  residencia!: string;

  @ApiProperty({ example: 'AGT' })
  source!: 'AGT';

  @ApiProperty({ example: false })
  cached!: boolean;

  @ApiProperty({ example: '2026-04-17T00:00:00.000Z', format: 'date-time' })
  timestamp!: string;
}

export class NifLookupPendingResponseDto {
  @ApiProperty({ example: '000181960LA019' })
  nif!: string;

  @ApiProperty({ example: 'processing' })
  status!: 'processing';

  @ApiProperty({ example: 'b9b5f0eb-31d4-4aa2-9d41-0f8802e6c9a5' })
  job_id!: string;

  @ApiProperty({ example: 15 })
  retry_after_seconds!: number;

  @ApiProperty({ example: '2026-04-17T00:00:00.000Z', format: 'date-time' })
  timestamp!: string;
}
