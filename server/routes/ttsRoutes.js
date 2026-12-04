import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { health, listVoices, createSpeech } from '../controllers/ttsController.js';
import { requireJson, validateTtsRequest } from '../middleware/validate.js';

const limiter = (limit) =>
  rateLimit({
    windowMs: 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: { code: 'TOO_MANY_REQUESTS', message: 'Too many requests. Please wait a minute and try again.' },
    },
  });

const router = Router();
router.get('/health', health);
router.get('/voices', limiter(30), listVoices);
router.post('/tts', limiter(10), requireJson, validateTtsRequest, createSpeech);

export default router;
