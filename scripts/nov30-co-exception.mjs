import { createHash, randomUUID } from 'node:crypto';
import { owner } from './publisher-lease.mjs';

export const scope = Object.freeze({
  id: 'gasfitter-ca:2026-11-30:carbon-monoxide-warning-signs-in-the-home',
  site: 'gasfitter.ca',
  date: '2026-11-30',
  slug: 'carbon-monoxide-warning-signs-in-the-home',
});

const sha = /^[a-f0-9]{40}$/;
const digest = /^[a-f0-9]{64}$/;
const leaseDuration = 30 * 60 * 1000;

export function hashExceptionPayload(articleBytes, imageBytes) {
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  return hash(JSON.stringify([hash(articleBytes), hash(imageBytes)]));
}

function assertContext(state, options) {
  const { caller, date, slug, jobId, expectedHead, observedHead, now } = options;
  if (state.site !== scope.site || state.soleOwner !== owner || caller !== owner ||
      typeof jobId !== 'string' || !jobId.trim()) throw Error('FOREIGN_EXCEPTION_WRITER');
  // The writer must still use this same expectedHead for the actual GitHub CAS.
  if (!sha.test(expectedHead) || expectedHead !== observedHead) throw Error('EXCEPTION_HEAD_CONFLICT');
  if (date !== scope.date || slug !== scope.slug || !Number.isFinite(now)) throw Error('INVALID_EXCEPTION_SCOPE');
  if (!state.completedDates.includes(scope.date)) throw Error('NATIVE_DATE_NOT_COMPLETE');
}

export function proposeExceptionClaim(state, approval, input) {
  const options = { now: Date.now(), ...input };
  assertContext(state, options);
  if (!approval || approval.status !== 'approved' || approval.owner !== owner ||
      typeof approval.approvalRef !== 'string' || !approval.approvalRef.trim() ||
      Object.entries(scope).some(([key, value]) => approval[key] !== value) ||
      !digest.test(approval.payloadHash) || approval.payloadHash !== options.payloadHash) {
    throw Error('EXACT_EXCEPTION_APPROVAL_REQUIRED');
  }
  if (state.exceptionHistory?.some(item => item.id === scope.id)) throw Error('EXCEPTION_ALREADY_CONSUMED');
  if (state.lease) {
    if (Date.parse(state.lease.expiresAt) > options.now) throw Error('ACTIVE_SOLE_WRITER_LEASE');
    throw Error('EXPIRED_LEASE_REQUIRES_CANONICAL_RECONCILIATION');
  }
  const lease = {
    owner,
    jobId: options.jobId,
    nonce: randomUUID(),
    date: scope.date,
    slug: scope.slug,
    exceptionId: scope.id,
    payloadHash: approval.payloadHash,
    approvalRef: approval.approvalRef,
    expectedHead: options.expectedHead,
    claimedAt: new Date(options.now).toISOString(),
    expiresAt: new Date(options.now + leaseDuration).toISOString(),
  };
  return { outcome: 'claimed', mutation: true, state: { ...state, lease } };
}

export function proposeExceptionFinish(state, input) {
  const options = { now: Date.now(), ...input };
  assertContext(state, options);
  const lease = state.lease;
  if (!lease || lease.exceptionId !== scope.id || lease.owner !== options.caller ||
      lease.date !== options.date || lease.slug !== options.slug || lease.jobId !== options.jobId ||
      lease.nonce !== options.nonce || lease.payloadHash !== options.payloadHash ||
      !(Date.parse(lease.expiresAt) > options.now)) throw Error('STALE_OR_FOREIGN_EXCEPTION_LEASE');
  if (state.exceptionHistory?.some(item => item.id === scope.id)) throw Error('EXCEPTION_ALREADY_CONSUMED');
  if (typeof options.proofRef !== 'string' || !options.proofRef.trim()) throw Error('EXCEPTION_PROOF_REQUIRED');
  const record = {
    id: scope.id,
    owner: lease.owner,
    jobId: lease.jobId,
    date: lease.date,
    slug: lease.slug,
    payloadHash: lease.payloadHash,
    approvalRef: lease.approvalRef,
    claimHead: lease.expectedHead,
    finishHead: options.expectedHead,
    proofRef: options.proofRef,
    result: 'source-committed',
    finishedAt: new Date(options.now).toISOString(),
  };
  return { ...state, lease: null, exceptionHistory: [...(state.exceptionHistory ?? []), record] };
}
