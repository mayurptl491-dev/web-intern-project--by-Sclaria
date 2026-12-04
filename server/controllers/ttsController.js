import { config, isConfigured } from '../utils/config.js';
import { LANGUAGES } from '../utils/languages.js';
import { ApiError } from '../utils/ApiError.js';
import { getVoices, synthesize } from '../services/ttsService.js';
import { saveAudio } from '../services/audioStore.js';

export const health = (req, res) =>
  res.json({
    status: 'ok',
    ttsConfigured: isConfigured(),
    maxTextLength: config.maxTextLength,
    languages: LANGUAGES,
  });

export async function listVoices(req, res, next) {
  try {
    res.json({ voices: await getVoices() });
  } catch (err) {
    next(err);
  }
}

export async function createSpeech(req, res, next) {
  try {
    const { language, voice } = req.tts;
    const voices = await getVoices();
    if (!voices.some((v) => v.id === voice && v.language === language)) {
      throw new ApiError(400, 'INVALID_VOICE', 'This voice does not belong to the selected language.');
    }
    const audio = await synthesize(req.tts);
    res.json({ success: true, audioUrl: await saveAudio(audio) });
  } catch (err) {
    next(err);
  }
}
