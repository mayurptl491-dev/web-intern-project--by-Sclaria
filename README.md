# Text-to-Speech Application

React + Node.js + Express app that converts text into speech using Azure Speech.

## Features
- Text input with character count, word count, 500-character limit and Clear
- 7 languages: English, Hindi, Gujarati, Marathi, Spanish, French, German
- Voice selection (with gender) and speaking speed
- Audio player (play, pause, seek, volume) and MP3 download
- Loading state, error messages, responsive layout, light and dark theme
- Browser voice fallback (no key needed; playback only, no download)

## Run locally
Requires Node.js 18 or newer.

```bash
# Terminal 1 (backend)
cd server
npm install
npm start

# Terminal 2 (frontend)
cd client
npm install
npm run dev
```
Open http://localhost:5173

Without a key the app runs in browser voice mode. Available languages then depend on the voices installed in your browser and computer.

## Enable Azure Speech (MP3 and download)
1. In the Azure portal, create a **Speech** resource (check the current free tier and limits).
2. Copy a key and the region from "Keys and Endpoint".
3. Copy `.env.example` to `.env` in the project root and set `TTS_API_KEY` and `TTS_REGION`.
4. Restart the backend.

## API
### GET /api/health
`{ "status": "ok", "ttsConfigured": true, "maxTextLength": 500, "languages": [{ "code": "en-US", "label": "English" }] }`

`ttsConfigured` only means a key and endpoint are set. It does not verify the key.

### GET /api/voices (30 requests per minute)
`{ "voices": [{ "id": "en-US-JennyNeural", "name": "Jenny", "language": "en-US", "gender": "Female" }] }`

### POST /api/tts (10 requests per minute)
Header: `Content-Type: application/json`

Request (`speed` is optional, 0.5 to 2):
`{ "text": "Hello", "language": "en-US", "voice": "en-US-JennyNeural", "speed": 1 }`

Response: `{ "success": true, "audioUrl": "/audio/<id>.mp3" }`

Errors: `{ "success": false, "error": { "code": "EMPTY_TEXT", "message": "Text must not be empty." } }`

| Status | Meaning |
|---|---|
| 200 | Success |
| 400 | Invalid text, language, voice, speed or JSON |
| 404 | Resource not found |
| 413 | Request body too large |
| 415 | Content-Type is not application/json |
| 429 | Too many requests |
| 500 | Internal server error |
| 503 | Speech service not configured, unreachable, or server key rejected |

A bad Azure key returns 503 `TTS_AUTH_FAILED`, not 401, because the visitor is not the one who failed to sign in. This app has no user login, so it does not return 201, 401 or 403.

## Security
API key stays on the server; input is validated and SSML-escaped; rate limiting; body and text limits; CORS allow-list; audio deleted after about 15 minutes. Use HTTPS in production. Rate limits are per IP; for a public site also set a spending or quota limit with the provider.

## Tests
`cd server && npm test` (after `npm install`). Import `postman/tts.postman_collection.json` into Postman for API tests.

## Deployment
**Backend (e.g. Render):** root directory `server`, build `npm install`, start `npm start`. Set `TTS_API_KEY`, `TTS_REGION`, `CLIENT_ORIGIN` (your frontend URL, no trailing slash) and `TRUST_PROXY=1` (check that this matches your host's proxy setup).

**Frontend (e.g. Vercel):** root directory `client`, framework Vite. Set `VITE_API_URL` to your backend URL.

## Database
None. This basic version does not store history.

## Possible next steps
User accounts, speech history, favorites, TXT/PDF/DOCX upload, pitch and style controls.
