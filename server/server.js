import express from 'express';
import cors from 'cors';
import { config, isConfigured } from './utils/config.js';
import ttsRoutes from './routes/ttsRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { removeExpiredAudio } from './services/audioStore.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy);
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(cors({ origin: config.origins, methods: ['GET', 'POST'] }));
app.use(express.json({ limit: '20kb' }));
app.use('/audio', express.static(config.audioDir, { index: false }));
app.use('/api', ttsRoutes);
app.use(notFound);
app.use(errorHandler);

removeExpiredAudio().catch(console.error);
setInterval(() => removeExpiredAudio().catch(console.error), 60 * 1000).unref();

app.listen(config.port, () => {
  console.log(`TTS server running on http://localhost:${config.port}`);
  if (!isConfigured()) console.warn('TTS_API_KEY / TTS_REGION not set. The app will use browser voices.');
});
