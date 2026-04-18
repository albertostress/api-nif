export class NifNotFoundError extends Error {
  constructor(public readonly nif: string) {
    super(`NIF ${nif} não encontrado`);
    this.name = 'NifNotFoundError';
  }
}

export class ScraperParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ScraperParseError';
  }
}

export class ScraperRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ScraperRequestError';
  }
}
