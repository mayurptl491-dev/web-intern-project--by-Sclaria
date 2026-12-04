// All Azure Speech communication lives here. To switch provider, rewrite only this file.
import { config, isConfigured } from '../utils/config.js';
import { ApiError } from '../utils/ApiError.js';
import { isSupportedLanguage } from '../utils/languages.js';
import { escapeXml } from '../utils/text.js';

const VOICE_CACHE_MS = 60 * 60 * 1000;
let cache = { voices: null, expires: 0 };

async function callAzure(path, options = {}) {
  if (!isConfigured()) {
    throw new ApiError(503, 'TTS_NOT_CONFIGURED', 'The speech service is not configured on the server.');
  }

  let res;
  let body;
  try {
    res = await fetch(`${config.endpoint}${path}`, {
      ...options,
      headers: { 'Ocp-Apim-Subscription-Key': config.apiKey, ...options.headers },
      signal: AbortSignal.timeout(15000),
    });
    body = Buffer.from(await res.arrayBuffer());
  } catch {
    throw new ApiError(503, 'TTS_UNAVAILABLE', 'Could not reach the speech service. Please try again.');
  }

  if (res.ok) return body;

  console.error(`Azure Speech responded with ${res.status}`);
  if (res.status === 401 || res.status === 403) {
    // A bad server key is a server problem, not the visitor's, so we do not send 401 to the browser.
    throw new ApiError(503, 'TTS_AUTH_FAILED', 'The server could not sign in to the speech service. Check the API key and region.');
  }
  if (res.status === 429) {
    throw new ApiError(429, 'TTS_RATE_LIMITED', 'The speech service is busy. Please wait and try again.');
  }
  throw new ApiError(503, 'TTS_UNAVAILABLE', 'The speech service could not process the request.');
}

export async function getVoices() {
  if (cache.voices && Date.now() < cache.expires) return cache.voices;

  const body = await callAzure('/cognitiveservices/voices/list');
  const voices = JSON.parse(body.toString('utf8'))
    .filter((v) => isSupportedLanguage(v.Locale))
    .map((v) => ({
      id: v.ShortName,
      name: v.DisplayName,
      language: v.Locale,
      gender: v.Gender,
    }));

  cache = { voices, expires: Date.now() + VOICE_CACHE_MS };
  return voices;
}

export function buildSsml({ text, language, voice, speed }) {
  const rate = Math.round((speed - 1) * 100);
  return (
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${escapeXml(language)}">` +
    `<voice name="${escapeXml(voice)}">` +
    `<prosody rate="${rate >= 0 ? '+' : ''}${rate}%">${escapeXml(text)}</prosody>` +
    `</voice></speak>`
  );
}

export function synthesize(input) {
  return callAzure('/cognitiveservices/v1', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'tts-student-app',
    },
    body: buildSsml(input),
  });
}
