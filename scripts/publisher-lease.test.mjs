import assert from 'node:assert/strict';import{proposeClaim,proposeFinish}from'./publisher-lease.mjs';
const head='a'.repeat(40),at=Date.parse('2026-11-13T17:00:00Z');const state={site:'gasfitter.ca',lease:null,completedDates:[],history:[],failures:[]};const q={published:[],queue:[{order:1,status:'published',neighbourhood:'Grandview-Woodland',appliance:'natural-gas-bbq'},{order:2,neighbourhood:'Grandview-Woodland',appliance:'gas-dryer'},{order:3,neighbourhood:'Dunbar',appliance:'outdoor-kitchen'},{order:4,neighbourhood:'Fairview',appliance:'gas-range'},{order:5,neighbourhood:'Marpole',appliance:'gas-dryer'}]};let a=proposeClaim(state,q,{jobId:'qa',date:'2026-11-13',expectedHead:head,now:at});assert.equal(a.item.order,4);assert.throws(()=>proposeClaim(a.state,q,{jobId:'other',date:'2026-11-13',expectedHead:head,now:at}),/ACTIVE/);assert.throws(()=>proposeFinish(a.state,{jobId:'qa',nonce:'foreign',result:'published',proofRef:'test',now:at}),/FOREIGN/);const failed=proposeFinish(a.state,{jobId:'qa',nonce:a.state.lease.nonce,result:'failed',proofRef:'synthetic-source-failure',now:at});const b=proposeClaim(failed,q,{jobId:'next',date:'2026-11-13',expectedHead:head,now:at});assert.equal(b.item.order,5);const done=proposeFinish(b.state,{jobId:'next',nonce:b.state.lease.nonce,result:'published',proofRef:'synthetic-test-only',now:at});assert.equal(proposeClaim(done,q,{jobId:'dup',date:'2026-11-13',expectedHead:head,now:at}).mutation,false);assert.throws(()=>proposeClaim(a.state,q,{jobId:'expired',date:'2026-11-13',expectedHead:head,now:at+31*60000}),/RECONCILIATION/);console.log('Lease regressions passed: fencing, family rotation, item isolation/backoff, daily dedup and expired-lease reconciliation. Synthetic local test; not native publication proof.');

const {proposeReconcileExpired}=await import('./publisher-lease.mjs');
const now=at+31*60000;
const opts={owner:a.state.lease.owner,jobId:'qa',nonce:a.state.lease.nonce,expectedHead:head,now,evidence:{sourceHead:head,writerStopped:true,proofRef:'test-only',slug:'example',publication:'absent',checkedAt:new Date(now).toISOString(),sourceChecked:true,liveChecked:true}};
assert.throws(()=>proposeReconcileExpired(a.state,{...opts,nonce:'other'}),/FOREIGN/);
assert.throws(()=>proposeReconcileExpired(a.state,{...opts,now:at}),/NOT_EXPIRED/);
assert.throws(()=>proposeReconcileExpired(a.state,{...opts,evidence:{...opts.evidence,liveChecked:false}}),/FRESH/);
assert.throws(()=>proposeReconcileExpired(a.state,{...opts,evidence:{...opts.evidence,sourceHead:'b'.repeat(40)}}),/EVIDENCE/);
assert.throws(()=>proposeReconcileExpired(a.state,{...opts,now:now+6*60000}),/FRESH/);
const recovered=proposeReconcileExpired(a.state,opts);
assert.equal(recovered.lease,null);assert.equal(recovered.completedDates.length,0);assert.equal(recovered.history[0].nonce,a.state.lease.nonce);
assert.equal(proposeClaim(recovered,q,{jobId:'new',date:'2026-11-14',expectedHead:head,now}).mutation,true);
assert.throws(()=>proposeFinish(recovered,{jobId:'qa',nonce:a.state.lease.nonce,result:'published',proofRef:'test',now}),/FOREIGN/);
console.log('Expired recovery: identity, expiry, fresh live/source proof, CAS head, retained history, and old-writer fencing passed.');

const unordered={published:[],queue:[{order:1,status:'published',date:'2026-11-25',neighbourhood:'Oakridge',appliance:'gas-dryer'},{order:2,status:'pending',neighbourhood:'Grandview',appliance:'gas-dryer'},{order:3,status:'pending',neighbourhood:'Dunbar',appliance:'outdoor-kitchen'},{order:31,status:'published',date:'2026-11-12',neighbourhood:'Grandview',appliance:'natural-gas-bbq'}]};
assert.equal(proposeClaim(state,unordered,{jobId:'chronological',date:'2026-11-26',expectedHead:head,now:at}).item.order,3);
console.log('Chronological latest publication regression passed despite older extra post at queue end.');

const { test } = await import('node:test');
test('prepared guides have priority inside the daily eligibility rules', () => {
  const options = {jobId:'prepared', date:'2026-11-13', expectedHead:head, now:at};
  const prepared = {...q, queue:q.queue.map(row => [2, 3, 5].includes(row.order)
    ? {...row, status:'prepared-for-publisher'} : row)};
  assert.equal(proposeClaim(state, prepared, options).item.order, 5);
  const backedOff = {...state, failures:[{order:5, attempts:3}]};
  assert.equal(proposeClaim(backedOff, prepared, options).item.order, 4);
});
const { owner } = await import('./publisher-lease.mjs');
const { scope, hashExceptionPayload, proposeExceptionClaim, proposeExceptionFinish } =
  await import('./nov29-bbq-exception.mjs');

const reviewTime = Date.parse('2026-11-29T20:00:00Z');
const payloadHash = hashExceptionPayload(Buffer.from('article'), Buffer.from('image'));
const approved = { ...scope, owner, status: 'approved', approvalRef: 'test-only', payloadHash };
const nov29 = { ...state, soleOwner: owner, completedDates: [scope.date], history: [{ date: scope.date, result: 'published' }] };
const request = { caller: owner, jobId: 'exception-test', date: scope.date, slug: scope.slug,
  payloadHash, expectedHead: head, observedHead: head, now: reviewTime };

test('exception approval is bound to the original article and image bytes', () => {
  assert.notEqual(hashExceptionPayload(Buffer.from('image'), Buffer.from('article')), payloadHash);
  for (const [changes, error] of [
    [{ caller: 'another-writer' }, /FOREIGN/],
    [{ date: '2026-11-30' }, /SCOPE/],
    [{ slug: 'another-post' }, /SCOPE/],
    [{ payloadHash: '0'.repeat(64) }, /APPROVAL/],
    [{ observedHead: 'b'.repeat(40) }, /HEAD_CONFLICT/],
  ]) assert.throws(() => proposeExceptionClaim(nov29, approved, { ...request, ...changes }), error);
  assert.throws(() => proposeExceptionClaim(nov29, { ...approved, status: 'pending-review' }, request), /APPROVAL/);
  assert.throws(() => proposeExceptionClaim({ ...nov29, completedDates: [] }, approved, request), /NATIVE_DATE/);
});

test('exception uses the single lease slot without changing ordinary rotation or completion', () => {
  const { state: locked } = proposeExceptionClaim(nov29, approved, request);
  assert.throws(() => proposeExceptionClaim(locked, approved, request), /ACTIVE/);
  assert.throws(() => proposeExceptionClaim(locked, approved, { ...request, now: reviewTime + 31 * 60000 }), /RECONCILIATION/);
  const existingNext = { jobId: 'ordinary', date: '2026-11-30', expectedHead: head, now: reviewTime };
  assert.throws(() => proposeClaim(locked, q, existingNext), /ACTIVE/);
  const newHead = 'b'.repeat(40);
  const finish = { ...request, nonce: locked.lease.nonce, proofRef: 'test-only', expectedHead: newHead, observedHead: newHead };
  assert.throws(() => proposeFinish(locked, { ...finish, result: 'published' }), /EXCEPTION_FINISH/);
  for (const changes of [{ nonce: 'wrong' }, { jobId: 'wrong' }, { payloadHash: '0'.repeat(64) }]) {
    assert.throws(() => proposeExceptionFinish(locked, { ...finish, ...changes }), /STALE_OR_FOREIGN/);
  }
  assert.throws(() => proposeExceptionFinish(locked, { ...finish, observedHead: head }), /HEAD_CONFLICT/);
  assert.throws(() => proposeExceptionFinish(locked, { ...finish, now: reviewTime + 30 * 60000 }), /STALE/);
  const finished = proposeExceptionFinish(locked, finish);
  assert.deepEqual(finished.completedDates, nov29.completedDates);
  assert.deepEqual(finished.history, nov29.history);
  assert.deepEqual(finished.failures, nov29.failures);
  assert.equal(finished.lease, null);
  assert.equal(finished.exceptionHistory[0].result, 'source-committed');
  assert.equal(proposeClaim(finished, q, { ...existingNext, date: scope.date }).outcome, 'already-published');
  assert.deepEqual(proposeClaim(finished, q, existingNext).item, proposeClaim(nov29, q, existingNext).item);
  assert.throws(() => proposeExceptionClaim(finished, approved, request), /CONSUMED/);
});

test('expired exception reconciliation is scoped and leaves ordinary data intact', () => {
  const { state: locked } = proposeExceptionClaim(nov29, approved, request);
  const now = reviewTime + 31 * 60000;
  const evidence = { sourceHead: head, writerStopped: true, proofRef: 'test-only', slug: scope.slug,
    publication: 'published', date: scope.date, payloadHash, canonicalVerified: true, checkedAt: new Date(now).toISOString(),
    sourceChecked: true, liveChecked: true };
  const options = { owner, expectedHead: head, jobId: request.jobId, nonce: locked.lease.nonce, evidence, now };
  assert.throws(() => proposeReconcileExpired(locked, { ...options, evidence: { ...evidence, slug: 'not-it' } }), /EVIDENCE/);
  assert.throws(() => proposeReconcileExpired(locked, { ...options, evidence: { ...evidence, payloadHash: '0'.repeat(64) } }), /EVIDENCE/);
  const absent = proposeReconcileExpired(locked, { ...options, evidence: { ...evidence, publication: 'absent' } });
  assert.equal(absent.exceptionHistory, undefined);
  assert.equal(proposeExceptionClaim(absent, approved, { ...request, now }).mutation, true);
  const recovered = proposeReconcileExpired(locked, options);
  assert.deepEqual(recovered.completedDates, nov29.completedDates);
  assert.deepEqual(recovered.history, nov29.history);
  assert.equal(recovered.exceptionHistory[0].id, scope.id);
  assert.throws(() => proposeExceptionClaim(recovered, approved, { ...request, now }), /CONSUMED/);
});
