import { config } from '../utils/config.js';
import { ApiError } from '../utils/ApiError.js';
import { cleanText } from '../utils/text.js';
import { isSupportedLanguage } from '../utils/languages.js';

export function requireJson(req, res, next) {
  if (!req.is('application/json')) {
    return next(new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json.'));
  }
  next();
}

export function validateTtsRequest(req, res, next) {
  const { text, language, voice, speed = 1 } = req.body || {};
  const fail = (code, message) => next(new ApiError(400, code, message));

  if (typeof text !== 'string') return fail('INVALID_TEXT', 'Text is required.');
  const cleaned = cleanText(text);
  if (!cleaned) return fail('EMPTY_TEXT', 'Text must not be empty.');
  if (cleaned.length > config.maxTextLength) {
    return fail('TEXT_TOO_LONG', `Text must be ${config.maxTextLength} characters or fewer.`);
  }
  if (typeof language !== 'string' || !isSupportedLanguage(language)) {
    return fail('INVALID_LANGUAGE', 'This language is not supported.');
  }
  if (typeof voice !== 'string' || !voice) return fail('INVALID_VOICE', 'A voice is required.');
  if (typeof speed !== 'number' || !(speed >= 0.5 && speed <= 2)) {
    return fail('INVALID_SPEED', 'Speed must be a number from 0.5 to 2.');
  }

  req.tts = { text: cleaned, language, voice, speed };
  next();
}
