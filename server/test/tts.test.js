import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTtsRequest, requireJson } from '../middleware/validate.js';
import { buildSsml } from '../services/ttsService.js';
import { cleanText } from '../utils/text.js';

const good = { text: 'Hello', language: 'en-US', voice: 'en-US-JennyNeural' };
const run = (body) => {
  let error;
  const req = { body };
  validateTtsRequest(req, {}, (e) => { error = e; });
  return { req, error };
};

test('accepts a valid request with default speed', () => {
  const { req, error } = run(good);
  assert.equal(error, undefined);
  assert.equal(req.tts.speed, 1);
});

for (const [name, change, code] of [
  ['missing text', { text: undefined }, 'INVALID_TEXT'],
  ['empty text', { text: '   ' }, 'EMPTY_TEXT'],
  ['long text', { text: 'a'.repeat(501) }, 'TEXT_TOO_LONG'],
  ['bad language', { language: 'xx-XX' }, 'INVALID_LANGUAGE'],
  ['missing voice', { voice: '' }, 'INVALID_VOICE'],
  ['bad speed', { speed: 5 }, 'INVALID_SPEED'],
]) {
  test(`rejects ${name}`, () => {
    const { error } = run({ ...good, ...change });
    assert.equal(error.status, 400);
    assert.equal(error.code, code);
  });
}

test('rejects non-JSON content type with 415', () => {
  let error;
  requireJson({ is: () => false }, {}, (e) => { error = e; });
  assert.equal(error.status, 415);
});

test('removes control characters but keeps Indian scripts and emoji', () => {
  assert.equal(cleanText('a\u0000b नमस्ते ગુજરાતી 🙂\uD800'), 'ab नमस्ते ગુજરાતી 🙂');
});

test('escapes user text so it cannot inject SSML', () => {
  const ssml = buildSsml({ ...good, text: '</prosody><break/> & "x"', speed: 1.5 });
  assert.ok(!ssml.includes('<break/>'));
  assert.ok(ssml.includes('&lt;/prosody&gt;'));
  assert.ok(ssml.includes('rate="+50%"'));
});
