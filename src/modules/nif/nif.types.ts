import type { NifLookupPendingResponse, NifLookupResponse } from '../../common/types/nif';

export interface NifLookupSuccessOutcome {
  kind: 'success';
  payload: NifLookupResponse;
}

export interface NifLookupPendingOutcome {
  kind: 'pending';
  payload: NifLookupPendingResponse;
}

export type NifLookupOutcome = NifLookupSuccessOutcome | NifLookupPendingOutcome;
