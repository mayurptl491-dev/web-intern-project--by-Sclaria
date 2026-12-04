// Removes control characters and unpaired surrogates (invalid in XML), keeping tabs and new lines.
export function cleanText(text) {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F￾￿]/g, '')
    .replace(/\p{Surrogate}/gu, '')
    .trim();
}

const XML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
export const escapeXml = (s) => s.replace(/[&<>"']/g, (c) => XML[c]);
