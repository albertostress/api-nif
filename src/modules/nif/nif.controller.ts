import { Controller, Get, HttpStatus, Param, Res } from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiExtraModels,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiSecurity,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { NormalizeNifPipe } from '../../common/pipes/normalize-nif.pipe';
import type { NifLookupPendingResponse, NifLookupResponse } from '../../common/types/nif';
import { NifService } from './nif.service';
import { NifLookupPendingResponseDto, NifLookupResponseDto } from './nif.openapi';
import { ApiErrorResponseDto } from '../shared/openapi/api-error-response.dto';

@ApiTags('NIF')
@ApiSecurity('api-key')
@ApiExtraModels(NifLookupResponseDto, NifLookupPendingResponseDto, ApiErrorResponseDto)
@Controller('nif')
export class NifController {
  constructor(private readonly nifService: NifService) {}

  @ApiOperation({
    summary: 'Look up Angolan NIF data',
    description:
      'Returns cached data immediately when available. Otherwise it enqueues a background lookup and waits briefly for completion.',
  })
  @ApiParam({ name: 'nif', description: 'Angolan NIF / tax number', example: '000181960LA019' })
  @ApiOkResponse({ type: NifLookupResponseDto, description: 'Fresh or cached NIF record.' })
  @ApiAcceptedResponse({ type: NifLookupPendingResponseDto, description: 'Lookup is still processing.' })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto, description: 'Invalid NIF format.' })
  @ApiUnauthorizedResponse({ type: ApiErrorResponseDto, description: 'Missing or invalid API key.' })
  @ApiTooManyRequestsResponse({ type: ApiErrorResponseDto, description: 'Rate limit exceeded.' })
  @ApiNotFoundResponse({ type: ApiErrorResponseDto, description: 'NIF not found in AGT.' })
  @ApiServiceUnavailableResponse({ type: ApiErrorResponseDto, description: 'Lookup failed or timed out.' })
  @Get(':nif')
  async getNif(
    @Param('nif', NormalizeNifPipe) nif: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<NifLookupResponse | NifLookupPendingResponse> {
    const outcome = await this.nifService.lookup(nif);

    if (outcome.kind === 'pending') {
      response.status(HttpStatus.ACCEPTED);
      return outcome.payload;
    }

    return outcome.payload;
  }
}
