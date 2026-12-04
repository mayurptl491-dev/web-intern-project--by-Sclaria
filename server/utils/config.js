import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(here, '../../.env') });

const region = (process.env.TTS_REGION || '').trim();

export const config = {
  port: Number(process.env.PORT) || 5000,
  apiKey: (process.env.TTS_API_KEY || '').trim(),
  endpoint: (process.env.TTS_ENDPOINT || (region ? `https://${region}.tts.speech.microsoft.com` : '')).replace(/\/+$/, ''),
  origins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()),
  maxTextLength: Number(process.env.MAX_TEXT_LENGTH) || 500,
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  audioDir: path.resolve(here, '../audio'),
  audioTtlMs: 15 * 60 * 1000,
};

export const isConfigured = () => Boolean(config.apiKey && config.endpoint);
