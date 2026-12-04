import { useEffect, useMemo, useState } from 'react';
import TextInput from '../components/TextInput.jsx';
import LanguageSelector from '../components/LanguageSelector.jsx';
import VoiceSelector from '../components/VoiceSelector.jsx';
import GenerateButton from '../components/GenerateButton.jsx';
import AudioPlayer from '../components/AudioPlayer.jsx';
import DownloadButton from '../components/DownloadButton.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { assetUrl, createSpeech, getHealth, getVoices } from '../services/api.js';
import * as browserSpeech from '../services/browserSpeech.js';

// Used until the server answers, so the dropdown is never empty.
const DEFAULT_LANGUAGES = [
  { code: 'en-US', label: 'English' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'gu-IN', label: 'Gujarati' },
  { code: 'mr-IN', label: 'Marathi' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
];
const primary = (code) => code.split('-')[0].toLowerCase();

export default function Home() {
  const [text, setText] = useState('Hello! Welcome to the Text-to-Speech App.');
  const [maxLength, setMaxLength] = useState(500);
  const [languages, setLanguages] = useState(DEFAULT_LANGUAGES);
  const [language, setLanguage] = useState('en-US');
  const [voices, setVoices] = useState([]);
  const [voiceId, setVoiceId] = useState('');
  const [speed, setSpeed] = useState(1);
  const [mode, setMode] = useState('loading'); // loading | server | browser | offline
  const [audioUrl, setAudioUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const health = await getHealth();
        if (!active) return;
        setMaxLength(health.maxTextLength);
        setLanguages(health.languages);
        if (!health.ttsConfigured) return setMode('browser');
        try {
          const data = await getVoices();
          if (!active) return;
          setVoices(data.voices);
          setMode('server');
        } catch (err) {
          // Server is up but Azure failed (for example a wrong key): use browser voices instead.
          if (!active) return;
          setError(`${err.message} Using browser voices instead.`);
          setMode('browser');
        }
      } catch (err) {
        if (!active) return;
        setError(err.message);
        setMode('offline');
      }
    })();
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    if (mode !== 'browser') return undefined;
    const unwatch = browserSpeech.watchVoices(setVoices);
    return () => { unwatch(); browserSpeech.stop(); };
  }, [mode]);

  // Server voices match the exact locale. Browser voices match by language (en-GB counts as English).
  const matches = (v, code) => (mode === 'browser' ? primary(v.language) === primary(code) : v.language === code);
  const languageVoices = useMemo(() => voices.filter((v) => matches(v, language)), [voices, language, mode]);
  const shownLanguages = useMemo(
    () => (mode === 'browser' ? languages.filter((l) => voices.some((v) => matches(v, l.code))) : languages),
    [languages, voices, mode],
  );

  // If the chosen language has no voices on this device, switch to one that does.
  useEffect(() => {
    if (mode === 'browser' && shownLanguages.length && !shownLanguages.some((l) => l.code === language)) {
      setLanguage(shownLanguages[0].code);
    }
  }, [mode, shownLanguages, language]);
  // Always use a voice that belongs to the selected language.
  const voice = languageVoices.find((v) => v.id === voiceId) || languageVoices[0];

  // Any change to the input makes the previous audio out of date.
  useEffect(() => {
    setAudioUrl('');
    if (mode === 'browser') browserSpeech.stop();
  }, [text, language, voice?.id, speed, mode]);

  async function generate() {
    setError('');
    if (!text.trim()) return setError('Please enter some text.');
    if (text.trim().length > maxLength) return setError(`Text must be ${maxLength} characters or fewer.`);
    if (!voice) return setError('No voice is available for this language.');

    if (mode === 'browser') {
      setSpeaking(true);
      browserSpeech.speak({
        text: text.trim(),
        voice,
        speed,
        onEnd: () => setSpeaking(false),
        onError: () => { setSpeaking(false); setError('The browser could not play this voice.'); },
      });
      return;
    }

    setLoading(true);
    setAudioUrl('');
    try {
      const data = await createSpeech({ text, language, voice: voice.id, speed });
      setAudioUrl(assetUrl(data.audioUrl));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function retry() {
    setError('');
    setMode('loading');
    setAttempt((n) => n + 1);
  }

  const ready = mode === 'server' || mode === 'browser';

  return (
    <main className="card">
      <header>
        <h1>Text to Speech</h1>
        <p>Turn written text into natural-sounding speech.</p>
      </header>

      {mode === 'offline' && (
        <p className="notice">
          Cannot reach the backend. Open a second terminal and run: <code>cd server</code>, then <code>npm install</code>, then <code>npm start</code>. After it says the server is running, click Retry.
        </p>
      )}
      {mode === 'browser' && voices.length === 0 && browserSpeech.isSupported() && (
        <p className="notice">No voices found yet. Wait a moment, or use Chrome/Edge, which include voices.</p>
      )}
      {mode === 'loading' && <p className="notice">Connecting to server…</p>}
      {mode === 'browser' && (
        <p className="notice">
          {browserSpeech.isSupported()
            ? 'Type or paste text, pick a language and voice, and listen to it as speech, or download it as an MP3.'
            : ''}
        </p>
      )}

      {/* Inputs are locked while generating so the result always matches what is on screen. */}
      <fieldset disabled={loading}>
        <TextInput value={text} maxLength={maxLength}
          onChange={(v) => { setText(v); setError(''); }}
          onClear={() => { setText(''); setError(''); }} />

        <div className="row">
          <LanguageSelector languages={shownLanguages} value={language}
            onChange={(v) => { setLanguage(v); setVoiceId(''); setError(''); }} />
          <VoiceSelector voices={languageVoices} value={voice?.id || ''} onChange={setVoiceId} />
        </div>

        <div className="field">
          <label htmlFor="speed">Speaking speed: {speed.toFixed(1)}×</label>
          <input id="speed" type="range" min="0.5" max="2" step="0.1" value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))} />
        </div>
      </fieldset>

      <ErrorMessage message={error} />

      {mode === 'offline' ? (
        <button type="button" className="primary" onClick={retry}>Retry connection</button>
      ) : (
        <GenerateButton loading={loading} onClick={generate}
          disabled={!ready || !text.trim() || text.trim().length > maxLength || !voice}
          label={mode === 'browser' ? 'Speak Text' : 'Generate Speech'} />
      )}

      {speaking && (
        <button type="button" className="secondary" onClick={() => { browserSpeech.stop(); setSpeaking(false); }}>
          Stop
        </button>
      )}

      {audioUrl && (
        <section className="result" aria-live="polite">
          <h2>Generated Audio</h2>
          <AudioPlayer src={audioUrl} onError={() => setError('The audio could not be loaded. Please generate it again.')} />
          <DownloadButton url={audioUrl} onError={setError} />
        </section>
      )}
    </main>
  );
}
