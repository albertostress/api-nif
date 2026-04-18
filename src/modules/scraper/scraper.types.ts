import type { NifLookupPayload } from '../../common/types/nif';

export interface ScraperResult {
  payload: NifLookupPayload;
  rawHtml: string;
}
