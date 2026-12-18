(function(root,factory){if(typeof module==='object')module.exports=factory();else root.SupportedCore=factory()})(this,function(){
'use strict';
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
function newRun(bank){return {id:uid(),createdAt:new Date().toISOString(),order:shuffle(bank.map(q=>q.id)),options:Object.fromEntries(bank.map(q=>[q.id,shuffle([0,1,2])])),events:[],activeSeconds:0,awaySeconds:0,questionSeconds:{},tabLeaves:0,copyCount:0,pasteCount:0,sessions:1}}
function stats(r,bank){
 const by=new Map(bank.map(q=>[q.id,q])),first={},firstEvents={},mastered=new Set();
 for(const e of r.events){if(!Object.hasOwn(first,e.q)){first[e.q]=e.choice;firstEvents[e.q]=e}if(by.get(e.q)?.answer===e.choice)mastered.add(e.q)}
 const n=Object.keys(first).length, firstCorrect=bank.filter(q=>first[q.id]===q.answer).length;
 const times=Object.values(firstEvents).map(e=>e.activeResponseSeconds).filter(Number.isFinite).sort((a,b)=>a-b);
 const mid=Math.floor(times.length/2), median=times.length?(times.length%2?times[mid]:(times[mid-1]+times[mid])/2):null;
 return {first,firstEvents,firstCorrect,firstCount:n,mastered:[...mastered],done:mastered.size===bank.length,success:mastered.size===bank.length,attempts:r.events.length,medianFirstSeconds:median,fastFirstCount:times.filter(t=>t<3).length,firstTimingCount:times.length}
}
function next(r,bank){
 const s=stats(r,bank);
 if(s.done)return null;
 const remaining=r.order.filter(id=>!s.mastered.includes(id));
 // A student gets exactly one response per item in each round.
 const counts=Object.fromEntries(remaining.map(id=>[id,r.events.filter(e=>e.q===id).length]));
 const round=Math.min(...Object.values(counts));
 return {id:remaining.find(id=>counts[id]===round),round};
}
function validate(s,bank,key){
 if(!s||s.version!==3||s.assignmentKey!==key||!s.student||typeof s.student.email!=='string'||!Array.isArray(s.runs)||!s.runs.length||!s.runs.some(r=>r.id===s.currentRun))throw Error('Progress belongs to another assignment or an unsupported version.');
 const ids=bank.map(q=>q.id);
 for(const r of s.runs){
  if(!r.id||!Number.isFinite(Date.parse(r.createdAt))||!Array.isArray(r.order)||r.order.length!==ids.length||new Set(r.order).size!==ids.length||r.order.some(id=>!ids.includes(id))||!Array.isArray(r.events))throw Error('Saved run is invalid.');
  for(const id of ids)if(!Array.isArray(r.options?.[id])||[...r.options[id]].sort().join('')!=='012')throw Error('Saved options are invalid.');
  for(const e of r.events)if(!e.id||!ids.includes(e.q)||!Number.isInteger(e.choice)||e.choice<0||e.choice>2||!Number.isFinite(Date.parse(e.at))||!Number.isFinite(e.activeResponseSeconds)||e.activeResponseSeconds<0||!Number.isInteger(e.seq)||e.seq<0)throw Error('Saved response is invalid.');
  for(const key of ['activeSeconds','awaySeconds','sessions','tabLeaves','copyCount','pasteCount'])if(!Number.isFinite(r[key])||r[key]<0)throw Error('Saved metrics are invalid.');
  if(!r.questionSeconds||Object.entries(r.questionSeconds).some(([id,v])=>!ids.includes(id)||!Number.isFinite(v)||v<0))throw Error('Saved timing is invalid.');
 }
 return s;
}
function merge(a,b,bank,key){
 validate(b,bank,key);if(!a)return structuredClone(b);validate(a,bank,key);
 if(a.student.email!==b.student.email)throw Error('Saved email does not match.');
 const runs=new Map(a.runs.map(r=>[r.id,structuredClone(r)]));
 for(const r of b.runs){
  if(!runs.has(r.id)){runs.set(r.id,structuredClone(r));continue}
  const t=runs.get(r.id);
  if(JSON.stringify(t.order)!==JSON.stringify(r.order)||JSON.stringify(t.options)!==JSON.stringify(r.options))throw Error('Conflicting run order.');
  const ev=new Map([...t.events,...r.events].map(e=>[e.id,e]));
  t.events=[...ev.values()].sort((x,y)=>x.seq-y.seq||x.at.localeCompare(y.at)||x.id.localeCompare(y.id));
  for(const k of ['activeSeconds','awaySeconds','tabLeaves','copyCount','pasteCount','sessions'])t[k]=Math.max(t[k],r[k]);
  for(const [id,v]of Object.entries(r.questionSeconds))t.questionSeconds[id]=Math.max(t.questionSeconds[id]||0,v);
  t.completedAt=t.completedAt||r.completedAt;
 }
 const out={...a,firstStart:[a.firstStart,b.firstStart].sort()[0],runs:[...runs.values()].sort((x,y)=>x.createdAt.localeCompare(y.createdAt)||x.id.localeCompare(y.id))};out.currentRun=out.runs.at(-1).id;return out;
}
return {shuffle,uid,newRun,stats,next,validate,merge};
});
