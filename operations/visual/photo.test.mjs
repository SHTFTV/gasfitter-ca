import {test} from 'node:test';
import assert from 'node:assert/strict';
import {verifyPhoto} from './photo.mjs';
const hash='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
test('verify current and legacy final photo hashes',()=>{
  verifyPhoto('abc',{finalSHA256:hash});
  verifyPhoto('abc',{outputSha256:hash});
});
test('reject changed, ambiguous and undocumented photos',()=>{
  assert.throws(()=>verifyPhoto('abcd',{finalSHA256:hash}),/changed/);
  assert.throws(()=>verifyPhoto('abc',{finalSHA256:hash,outputSha256:'0'.repeat(64)}),/Conflicting/);
  for(const p of [undefined,{originalSHA256:hash},{finalSHA256:'bad'}])
    assert.throws(()=>verifyPhoto('abc',p),/malformed/);
});
