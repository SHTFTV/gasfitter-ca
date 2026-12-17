import {createHash} from 'node:crypto';

export function verifyPhoto(bytes, provenance) {
  const {finalSHA256, outputSha256} = provenance ?? {};
  if (finalSHA256 && outputSha256 && finalSHA256 !== outputSha256)
    throw Error('Conflicting photo identity hashes');
  const expected = finalSHA256 ?? outputSha256;
  if (!/^[a-f0-9]{64}$/.test(expected ?? '')) throw Error('Missing or malformed final photo hash');
  if (createHash('sha256').update(bytes).digest('hex') !== expected)
    throw Error('Photo identity changed');
}
