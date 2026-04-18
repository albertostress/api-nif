import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isValidNif, normalizeNif } from '../utils/nif.util';

@Injectable()
export class NormalizeNifPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const nif = normalizeNif(value);

    if (!isValidNif(nif)) {
      throw new BadRequestException('Invalid NIF format.');
    }

    return nif;
  }
}
