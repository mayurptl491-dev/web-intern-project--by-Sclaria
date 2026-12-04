// Fallback using the Web Speech API. It can speak, but it cannot create a downloadable file.
export const isSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export function watchVoices(onChange) {
  if (!isSupported()) return () => {};
  const synth = window.speechSynthesis;
  const update = () =>
    onChange(
      synth.getVoices().map((v) => ({
        id: v.voiceURI,
        name: v.name,
        language: v.lang.replace('_', '-'),
        raw: v,
      })),
    );
  update();
  synth.addEventListener('voiceschanged', update);
  return () => synth.removeEventListener('voiceschanged', update);
}

export function speak({ text, voice, speed, onEnd, onError }) {
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice.raw;
  utterance.lang = voice.language;
  utterance.rate = speed;
  utterance.onend = onEnd;
  utterance.onerror = (e) => {
    if (e.error === 'canceled' || e.error === 'interrupted') return onEnd();
    onError();
  };
  synth.speak(utterance);
}

export const stop = () => isSupported() && window.speechSynthesis.cancel();
