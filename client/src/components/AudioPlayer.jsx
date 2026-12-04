// The native <audio> element provides play, pause, seek and volume controls.
export default function AudioPlayer({ src, onError }) {
  return <audio className="player" controls autoPlay src={src} onError={onError} />;
}
