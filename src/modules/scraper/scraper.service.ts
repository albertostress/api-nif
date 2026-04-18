import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import * as cheerio from 'cheerio';
import https from 'node:https';
import { randomInt } from 'node:crypto';
import type { NifLookupSource } from '../../common/types/nif';
import { NifNotFoundError, ScraperParseError, ScraperRequestError } from './scraper.errors';
import type { ScraperResult } from './scraper.types';

@Injectable()
export class ScraperService {
  private readonly logger = new Logger(ScraperService.name);
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly maxRetries: number;
  private readonly delayMinMs: number;
  private readonly delayMaxMs: number;
  private readonly rejectUnauthorized: boolean;
  private readonly userAgents: string[];

  constructor(private readonly configService: ConfigService) {
    this.baseUrl = this.configService.get<string>(
      'AGT_BASE_URL',
      'https://portaldocontribuinte.minfin.gov.ao',
    );
    this.timeoutMs = this.configService.get<number>('SCRAPER_TIMEOUT_MS', 20_000);
    this.maxRetries = this.configService.get<number>('SCRAPER_MAX_RETRIES', 3);
    this.delayMinMs = this.configService.get<number>('SCRAPER_DELAY_MIN_MS', 1000);
    this.delayMaxMs = this.configService.get<number>('SCRAPER_DELAY_MAX_MS', 2000);
    this.rejectUnauthorized = this.parseBoolean(
      this.configService.get<unknown>('SCRAPER_TLS_REJECT_UNAUTHORIZED', false),
      false,
    );
    this.userAgents = this.configService
      .get<string>('SCRAPER_USER_AGENT_POOL', '')
      .split('|')
      .map((value) => value.trim())
      .filter(Boolean);
  }

  async scrape(nif: string): Promise<ScraperResult> {
    const maxAttempts = Math.max(1, this.maxRetries + 1);
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      if (attempt > 1) {
        const retryDelay = this.randomDelayMs();
        this.logger.warn(`Retrying AGT lookup for ${nif} in ${retryDelay}ms (attempt ${attempt}/${maxAttempts})`);
        await this.sleep(retryDelay);
      }

      try {
        const html = await this.fetchHtml(nif);
        return this.parseHtml(nif, html);
      } catch (error) {
        if (error instanceof NifNotFoundError) {
          throw error;
        }

        if (error instanceof ScraperParseError) {
          throw error;
        }

        lastError = error instanceof Error ? error : new Error('Unknown scraper error');
      }
    }

    throw new ScraperRequestError(
      lastError?.message ?? `Unable to scrape AGT NIF data after ${maxAttempts} attempts`,
    );
  }

  private async fetchHtml(nif: string): Promise<string> {
    const url = `${this.baseUrl.replace(/\/$/, '')}/consultar-nif-do-contribuinte?nif=${encodeURIComponent(nif)}`;
    const userAgent = this.pickUserAgent();

    try {
      const response = await axios.get<string>(url, {
        timeout: this.timeoutMs,
        httpsAgent: new https.Agent({ rejectUnauthorized: this.rejectUnauthorized }),
        responseType: 'text',
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'pt-PT,pt;q=0.9,en;q=0.8',
          Connection: 'keep-alive',
          Referer: `${this.baseUrl.replace(/\/$/, '')}/consultar-nif-do-contribuinte`,
          'User-Agent': userAgent,
        },
        transformResponse: [(data) => data],
        validateStatus: (status) => status >= 200 && status < 300,
      });

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new ScraperRequestError(
          `Failed to fetch AGT page (${error.response?.status ?? 'network error'}): ${error.message}`,
        );
      }

      throw new ScraperRequestError(error instanceof Error ? error.message : 'Failed to fetch AGT page');
    }
  }

  private parseHtml(nif: string, html: string): ScraperResult {
    if (/NIF\s+n[ãa]o\s+encontrado/i.test(html)) {
      throw new NifNotFoundError(nif);
    }

    const $ = cheerio.load(html);
    const resultPanel = $('#panelNIF_content');

    if (!resultPanel.length) {
      throw new ScraperParseError('AGT result panel not found.');
    }

    const groups = resultPanel.find('.form-group').toArray();
    if (!groups.length) {
      throw new ScraperParseError('AGT result groups not found.');
    }

    let nome = '';
    let tipo = '';
    let estado = '';
    let inadimplente = '';
    let regimeIva = '';
    let residencia = '';
    let lastVisibleValue = '';
    let parsedNif = nif;

    for (const group of groups) {
      const labelNode = $(group).find('label').first();
      const valueNode = $(group).find('label').last();

      const labelText = this.cleanText(labelNode.text());
      const valueText = this.cleanText(valueNode.text());
      const normalizedLabel = labelText.replace(/:$/, '').trim().toLowerCase();

      if (valueText) {
        lastVisibleValue = valueText;
      }

      if (normalizedLabel.includes('nif') || valueNode.attr('id') === 'taxPayerNidId') {
        parsedNif = valueText || nif;
        continue;
      }

      if (normalizedLabel.includes('nome')) {
        nome = valueText;
        continue;
      }

      if (normalizedLabel.includes('tipo')) {
        tipo = valueText;
        continue;
      }

      if (normalizedLabel.includes('estado')) {
        estado = valueText;
        continue;
      }

      if (normalizedLabel.includes('inadimplente')) {
        inadimplente = valueText;
        continue;
      }

      if (normalizedLabel.includes('regime de iva') || normalizedLabel.includes('regime iva')) {
        regimeIva = valueText;
        continue;
      }

      if (
        normalizedLabel.includes('resid') ||
        normalizedLabel.includes('não residente') ||
        normalizedLabel.includes('nao residente') ||
        normalizedLabel === ''
      ) {
        residencia = valueText || residencia;
      }
    }

    if (!residencia && lastVisibleValue) {
      residencia = lastVisibleValue;
    }

    if (!nome || !tipo || !estado || !inadimplente || !regimeIva || !residencia) {
      throw new ScraperParseError('Unable to extract the full NIF payload from AGT response.');
    }

    const payload = {
      nif: parsedNif,
      nome,
      tipo,
      estado,
      inadimplente,
      regime_iva: regimeIva,
      residencia,
      source: 'AGT' as NifLookupSource,
      timestamp: new Date().toISOString(),
    };

    return {
      payload,
      rawHtml: html,
    };
  }

  private cleanText(value: string): string {
    return value.replace(/\s+/g, ' ').trim();
  }

  private parseBoolean(value: unknown, fallback: boolean): boolean {
    if (typeof value === 'boolean') {
      return value;
    }

    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (['true', '1', 'yes', 'y', 'on'].includes(normalized)) {
        return true;
      }
      if (['false', '0', 'no', 'n', 'off'].includes(normalized)) {
        return false;
      }
    }

    return fallback;
  }

  private pickUserAgent(): string {
    if (!this.userAgents.length) {
      return 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
    }

    const index = randomInt(0, this.userAgents.length);
    return this.userAgents[index] ?? this.userAgents[0];
  }

  private randomDelayMs(): number {
    const min = Math.min(this.delayMinMs, this.delayMaxMs);
    const max = Math.max(this.delayMinMs, this.delayMaxMs);
    return randomInt(min, max + 1);
  }

  private async sleep(ms: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
}
