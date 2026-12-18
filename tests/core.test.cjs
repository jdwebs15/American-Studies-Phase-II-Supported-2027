const assert=require('node:assert/strict'),K=require('../shared/core.js');
const B=Array.from({length:25},(_,i)=>({id:'q'+i,answer:i%3,choices:['a','b','c']}));
const r=K.newRun(B);
function respond(correct,active=4){const t=K.next(r,B),q=B.find(x=>x.id===t.id);r.events.push({id:K.uid(),q:q.id,choice:correct?q.answer:(q.answer+1)%3,seq:r.events.length,at:new Date().toISOString(),activeResponseSeconds:active});return t}
const miss=respond(false,1);assert.equal(miss.round,0);assert.notEqual(K.next(r,B).id,miss.id);
for(let i=0;i<24;i++) assert.equal(respond(true).round,0);
assert.equal(K.stats(r,B).firstCorrect,24);assert.equal(K.stats(r,B).done,false);
assert.equal(K.next(r,B).id,miss.id);assert.equal(K.next(r,B).round,1);
respond(false,1);assert.equal(K.next(r,B).round,2);respond(true);const s=K.stats(r,B);
assert.equal(s.done,true);assert.equal(s.firstCorrect,24);assert.equal(s.attempts,27);assert.equal(s.fastFirstCount,1);
const state={version:3,assignmentKey:'test',student:{email:'student@example.invalid'},firstStart:r.createdAt,currentRun:r.id,runs:[r]};
assert.deepEqual(K.merge(state,state,B,'test').runs[0].events,r.events);K.validate(state,B,'test');
assert.throws(()=>K.validate(state,B,'different'));
const newR=K.newRun(B); assert.equal(K.stats(newR,B).attempts,0);
assert.notEqual(JSON.stringify(newR.order),JSON.stringify(r.order));
console.log('PASS deferred first-pass correction, unlimited retry, timestamp metric, merge and validation, randomization');
