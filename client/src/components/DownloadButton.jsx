import { useState } from 'react';

// Fetches the file as a blob so download also works when frontend and backend are on different domains.
export default function DownloadButton({ url, onError }) {
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      const objectUrl = URL.createObjectURL(await res.blob());
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'speech.mp3';
      link.click();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch {
      onError('Download failed. The audio may have expired, so generate it again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className="secondary" onClick={download} disabled={busy}>
      {busy ? 'Downloading…' : 'Download Audio (MP3)'}
    </button>
  );
}
