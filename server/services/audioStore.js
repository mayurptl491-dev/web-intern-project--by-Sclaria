// Temporary audio storage: files are deleted after config.audioTtlMs.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { config } from '../utils/config.js';

export async function saveAudio(buffer) {
  await fs.mkdir(config.audioDir, { recursive: true });
  const name = `${crypto.randomUUID()}.mp3`;
  await fs.writeFile(path.join(config.audioDir, name), buffer);
  return `/audio/${name}`;
}

export async function removeExpiredAudio() {
  const files = await fs.readdir(config.audioDir).catch(() => []);
  await Promise.all(
    files.map(async (file) => {
      const full = path.join(config.audioDir, file);
      const stat = await fs.stat(full).catch(() => null);
      if (stat && Date.now() - stat.mtimeMs > config.audioTtlMs) await fs.rm(full, { force: true });
    }),
  );
}
