export type NifLookupSource = 'AGT';
export type NifLookupSessionStatus = 'pending' | 'success' | 'not_found' | 'error';

export interface NifLookupPayload {
  nif: string;
  nome: string;
  tipo: string;
  estado: string;
  inadimplente: string;
  regime_iva: string;
  residencia: string;
  source: NifLookupSource;
  timestamp: string;
}

export interface NifLookupResponse extends NifLookupPayload {
  cached: boolean;
}

export interface NifLookupPendingResponse {
  nif: string;
  status: 'processing';
  job_id: string;
  retry_after_seconds: number;
  timestamp: string;
}

export interface NifLookupSession {
  nif: string;
  sessionId: string;
  status: NifLookupSessionStatus;
  data?: NifLookupPayload;
  error?: string;
  updatedAt: string;
}

export interface NifLookupJobData {
  nif: string;
  sessionId: string;
  requestedAt: string;
}

export interface NifLookupJobDescriptor {
  jobId: string;
  sessionId: string;
}

