'use strict';
const APPS_SCRIPT_URL="https://script.google.com/macros/s/AKfycbxENUBm5pd966tRn1g9R7HH0zSXcEI10LGLivzQzN0pn6b0ytZHJdV8HU9i0ihYtHJW/exec";
const D=JSON.parse(document.getElementById('assignment-data').textContent),C=D.config,Q=D.questions,K=SupportedCore,$=id=>document.getElementById(id);
let state=null,started=false,locked=false,last=Date.now(),wasHidden=document.hidden,currentId=null,cloudTimer=null,speechRate=0.9,voiceAvailable='speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const who=()=>({name:$('studentName').value.trim(),period:$('period').value,email:$('email').value.trim().toLowerCase()});
const key=()=>C.assignmentKey+'|'+who().email;
const run=()=>state.runs.find(r=>r.id===state.currentRun);
const result=()=>K.stats(run(),Q);
const fmt=sec=>{if(sec==null||!Number.isFinite(sec))return 'Not measured';if(sec<10)return Math.max(0,sec).toFixed(1)+'s';const n=Math.max(0,Math.round(sec)),h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;return h?h+'h '+m+'m '+s+'s':m?m+'m '+s+'s':s+'s'};
const stamp=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'medium'}):'Unavailable';
function valid(){return $('identity').reportValidity()}
function notice(t){$('saveStatus').textContent=t}
function tick(){
 const now=Date.now(),sec=Math.max(0,(now-last)/1000);last=now;
 if(started&&state){const r=run();if(wasHidden)r.awaySeconds+=sec;else{r.activeSeconds+=sec;if(currentId&&!locked)r.questionSeconds[currentId]=(r.questionSeconds[currentId]||0)+sec}}
 wasHidden=document.hidden;
}
function save(){
 if(!state)return;tick();
 try{localStorage.setItem(key(),JSON.stringify(state));localStorage.setItem(C.assignmentKey+'|identity',JSON.stringify(who()));notice('Progress saved on this device.')}
 catch{notice('Device storage unavailable. Download a progress file before closing.')}
}
function loadLocal(){try{const v=localStorage.getItem(key());if(v)state=K.merge(state,JSON.parse(v),Q,C.assignmentKey)}catch(e){notice('Could not restore device save: '+e.message)}}
function begin(){
 if(!valid())return;state=null;loadLocal();
 if(!state)state={version:3,assignmentKey:C.assignmentKey,student:who(),firstStart:new Date().toISOString(),runs:[],currentRun:null};
 if(!state.runs.length){const r=K.newRun(Q);state.runs.push(r);state.currentRun=r.id}else run().sessions++;
 state.student=who();started=!result().done;last=Date.now();$('identity').hidden=true;$('workspace').hidden=false;render();save();
}
function updateStats(){
 const s=result();$('stats').textContent=s.mastered.length+' / '+Q.length+' mastered · First answers correct '+s.firstCorrect+' / '+s.firstCount+' answered · '+s.attempts+' attempts';
 $('progress').value=s.mastered.length;
}
function stopSpeech(){if(voiceAvailable)window.speechSynthesis.cancel()}
function speak(text){
 if(!voiceAvailable){$('speechStatus').textContent='Read-aloud is not available in this browser. Use your Chromebook’s approved text-to-speech tool.';return}
 stopSpeech();try{const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=speechRate;u.onend=()=>{if($('speechStatus'))$('speechStatus').textContent='Read-aloud finished.'};u.onerror=e=>{if($('speechStatus')&&!['interrupted','canceled'].includes(e.error))$('speechStatus').textContent='Read-aloud could not start. Use your approved text-to-speech tool.'};window.speechSynthesis.speak(u);$('speechStatus').textContent='Reading aloud. Use headphones.'}catch{$('speechStatus').textContent='Read-aloud unavailable. Use your approved text-to-speech tool.'}
}
function render(){
 stopSpeech();locked=false;currentId=null;updateStats();const task=K.next(run(),Q),s=result();
 if(!task){complete();return}
 $('ticket').hidden=true;$('questionCard').hidden=false;started=true;currentId=task.id;last=Date.now();
 const q=Q.find(x=>x.id===task.id),reading=D.readings[String(q.standards[0])],order=run().options[q.id];
 const isCorrection=task.round>0;
 $('runStatus').textContent=isCorrection?'Correction round '+task.round+' · Review the reading and reconsider. First-pass score is already recorded.':'First pass · '+(s.firstCount+1)+' of '+Q.length+'. Missed items return in a correction round.';
 $('questionCard').innerHTML=`<p class="eyebrow">${isCorrection?'Correction round '+task.round:'Question '+(s.firstCount+1)+' of '+Q.length} · ${esc(q.cs)}</p>
 <section class="reading" aria-label="Supporting reading"><h3>Read or listen</h3>
 <div class="speech"><button type="button" id="readSummary">▶ Read passage</button><button type="button" id="pauseSpeech">Pause / resume</button><button type="button" id="stopSpeech">Stop</button><label>Speed <select id="speechRate"><option value="0.75">Slower</option><option value="0.9">Moderate</option><option value="1">Normal</option></select></label></div>
 <p id="readingText">${esc(reading.summary)}</p><details><summary>More reading on this topic</summary><button type="button" id="readDetail" class="secondary">▶ Read expanded passage</button><p>${esc(reading.detail).replaceAll('•',' • ')}</p></details><p class="small-note" id="speechStatus" role="status">${voiceAvailable?'Listen with headphones or read at your own pace.':'Browser speech is unavailable; use your usual approved text-to-speech tool.'}</p></section>
 <h2 id="prompt" tabindex="-1">${esc(q.prompt)}</h2><div class="speech answer-read"><button type="button" id="readQuestion">▶ Read question and choices</button></div>
 <div class="choices">${order.map((o,i)=>`<button class="choice" data-option="${o}"><b>${'ABC'[i]}</b><span>${esc(q.choices[o])}</span></button>`).join('')}</div>
 <div class="feedback-area"><p id="feedback" role="status" aria-live="polite"></p><button id="readFeedback" class="secondary" hidden>▶ Read feedback</button><button id="next" type="button" hidden>Continue →</button></div>`;
 $('speechRate').value=String(speechRate);$('speechRate').onchange=e=>{speechRate=Number(e.target.value);stopSpeech()};
 $('readSummary').onclick=()=>speak(reading.summary);$('readDetail').onclick=()=>speak(reading.detail.replaceAll('•','. '));
 $('readQuestion').onclick=()=>speak(q.prompt+'. '+order.map((o,i)=>'Option '+('ABC'[i])+'. '+q.choices[o]).join('. '));
 $('pauseSpeech').onclick=()=>{if(voiceAvailable){if(window.speechSynthesis.paused)window.speechSynthesis.resume();else window.speechSynthesis.pause()}};
 $('stopSpeech').onclick=()=>{stopSpeech();$('speechStatus').textContent='Read-aloud stopped.'};
 if(!voiceAvailable)for(const id of ['readSummary','readDetail','readQuestion','pauseSpeech','stopSpeech','speechRate'])$(id).disabled=true;
 $('questionCard').querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>answer(Number(b.dataset.option),b));
 $('next').onclick=render;$('readFeedback').onclick=()=>speak($('feedback').textContent);$('prompt').focus({preventScroll:true});
}
function answer(choice,button){
 if(locked||!currentId)return;tick();const r=run(),q=Q.find(q=>q.id===currentId);
 // Cumulative active seconds on this question minus prior attempts' time, including resumed time.
 const prior=r.events.filter(e=>e.q===q.id).reduce((n,e)=>n+e.activeResponseSeconds,0);
 const secs=Math.max(0,(r.questionSeconds[q.id]||0)-prior);
 r.events.push({id:K.uid(),seq:r.events.length,q:q.id,choice,at:new Date().toISOString(),activeResponseSeconds:secs});
 locked=true;stopSpeech();document.querySelectorAll('[data-option]').forEach(b=>b.disabled=true);
 if(choice===q.answer){button.classList.add('correct');$('feedback').textContent='Correct. '+q.explanation}
 else{button.classList.add('wrong');$('feedback').textContent='Not yet. '+q.hint+' Revisit this question in the next correction round.'}
 currentId=null;updateStats();const s=result();
 $('next').textContent=s.done?'View completion ticket →':'Continue →';$('next').hidden=false;$('readFeedback').hidden=!voiceAvailable;
 if(s.done){r.completedAt=r.completedAt||new Date().toISOString();started=false}
 save();clearTimeout(cloudTimer);
 // Background sends use the existing teacher endpoint; local progress is saved first.
 cloudTimer=setTimeout(()=>send(false),1000);
 $('next').focus({preventScroll:true});
}
function tile(label,value,time=false){return `<div class="metric ${time?'time':''}"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`}
function complete(){
 tick();const r=run(),s=result();r.completedAt=r.completedAt||new Date().toISOString();started=false;currentId=null;stopSpeech();$('questionCard').hidden=true;$('ticket').hidden=false;
 $('runStatus').textContent='All 25 questions mastered. Your original first responses and timing remain recorded.';
 const cumulative=state.runs.reduce((a,x)=>a+x.events.length,0),orig=K.stats(state.runs[0],Q),elapsed=Math.max(0,(Date.parse(r.completedAt)-Date.parse(r.createdAt))/1000);
 const avg=Object.values(r.questionSeconds).reduce((n,x)=>n+x,0)/Q.length,teacherFlags=[];
 if(s.firstCorrect<20)teacherFlags.push('First-pass score below 20/25');
 if(s.fastFirstCount>0)teacherFlags.push(s.fastFirstCount+' first response'+(s.fastFirstCount===1?'':'s')+' under 3 active seconds');
 const rows=r.order.map((id,i)=>{const e=s.firstEvents[id],q=Q.find(q=>q.id===id);return `<tr><td>${i+1} · ${esc(q.cs)}</td><td>${esc(stamp(e?.at))}</td><td>${esc(fmt(e?.activeResponseSeconds))}</td><td>${esc(fmt(r.questionSeconds[id]||0))}</td><td>${r.events.filter(x=>x.q===id).length}</td></tr>`}).join('');
 $('ticket').innerHTML=`<p class="eyebrow">Completion ticket</p><p class="student">${esc(state.student.name)}</p><h2>${esc(C.title)}</h2><div class="result-banner">Mastery complete · ${s.mastered.length} / ${Q.length} correct after practice</div>
 <div class="tile-grid">${tile('First-attempt score (this run)',s.firstCorrect+' / '+Q.length+' · '+Math.round(s.firstCorrect/Q.length*100)+'%')}${tile('Total attempts (this run)',s.attempts)}${tile('Assignment started',stamp(state.firstStart),true)}${tile('Run completed',stamp(r.completedAt),true)}${tile('Active working time (this run)',fmt(r.activeSeconds))}${tile('Elapsed time (this run)',fmt(elapsed))}${tile('Median first-response time',fmt(s.medianFirstSeconds))}${tile('First responses under 3 active seconds',s.fastFirstCount+' / '+s.firstTimingCount)}${tile('Average active time per question',fmt(avg))}${tile('Cumulative attempts (all runs)',cumulative)}${tile('Original run first-attempt score',orig.firstCorrect+' / '+orig.firstCount)}${tile('Away time while open',fmt(r.awaySeconds))}</div>
 ${teacherFlags.length?'<p class="teacher-note"><strong>Review indicator:</strong> '+esc(teacherFlags.join(' · '))+'. Completion earned; these indicators are for teacher follow-up, not automatic penalties.</p>':'<p>Great job completing the assignment. First-attempt results are preserved.</p>'}
 <p class="small-note">Period ${esc(state.student.period)} · Run ${state.runs.length} · Run started ${esc(stamp(r.createdAt))} · Sessions ${r.sessions} · Tab departures ${r.tabLeaves}.</p><p class="small-note">Active time is time the worksheet was visible and in progress, including reading and feedback. It does not prove attention. Elapsed time includes time between sessions; timing is not used to deny completion.</p>
 <details><summary>Question-by-question timing (no answer key)</summary><div class="timing-wrap"><table class="timing-table"><thead><tr><th>First-pass order / CS</th><th>First response timestamp</th><th>Active time to first response</th><th>Total question time</th><th>Attempts</th></tr></thead><tbody>${rows}</tbody></table></div></details>
 <div class="actions"><button id="submitRecord">Send completion record</button><button id="printTicket" class="secondary">Print ticket</button></div>`;
 $('submitRecord').onclick=()=>send(true);$('printTicket').onclick=()=>window.print();save();
}
function restart(){
 if(!state||!confirm('Start a new run? Earlier first scores, timestamps, and cumulative attempts remain recorded.'))return;
 tick();stopSpeech();const r=K.newRun(Q);state.runs.push(r);state.currentRun=r.id;started=true;locked=false;currentId=null;last=Date.now();save();render();
}
function payload(){
 tick();const r=run(),s=result(),all=state.runs,cumulative=all.reduce((n,r)=>n+r.events.length,0),sum=k=>all.reduce((n,r)=>n+(r[k]||0),0);
 return {assignmentKey:C.assignmentKey,assignmentTitle:C.title,course:'American Studies Phase II',assignmentType:C.type,supported:true,student:state.student,state:structuredClone(state),answers:Object.fromEntries(r.events.map(e=>[e.q,e.choice])),mastered:Object.fromEntries(s.mastered.map(id=>[id,true])),firstResponses:s.first,firstResponseTimestamps:Object.fromEntries(Object.entries(s.firstEvents).map(([id,e])=>[id,e.at])),firstResponseSeconds:Object.fromEntries(Object.entries(s.firstEvents).map(([id,e])=>[id,e.activeResponseSeconds])),score:s.firstCorrect,total:Q.length,percent:Math.round(s.firstCorrect/Q.length*100),masteryScore:s.mastered.length,masteryPercent:Math.round(s.mastered.length/Q.length*100),firstAttemptScore:s.firstCorrect,firstAttemptPercent:Math.round(s.firstCorrect/Q.length*100),originalFirstAttemptScore:K.stats(all[0],Q).firstCorrect,attemptCount:cumulative,totalAttempts:cumulative,currentRunAttempts:s.attempts,cumulativeAttempts:cumulative,wrongAttempts:all.reduce((a,x)=>a+x.events.filter(e=>Q.find(q=>q.id===e.q)?.answer!==e.choice).length,0),firstStart:state.firstStart,runStart:r.createdAt,endTime:r.completedAt||null,elapsedSeconds:((r.completedAt?Date.parse(r.completedAt):Date.now())-Date.parse(state.firstStart))/1000,activeSeconds:sum('activeSeconds'),awaySeconds:sum('awaySeconds'),tabLeaves:sum('tabLeaves'),copyCount:sum('copyCount'),pasteCount:sum('pasteCount'),questionSeconds:r.questionSeconds,medianFirstResponseSeconds:s.medianFirstSeconds,fastFirstCount:s.fastFirstCount,firstTimingCount:s.firstTimingCount,sessions:sum('sessions'),runs:all.length,successfulRun:s.success,completionResult:s.success?'completed':'in progress',reviewIndicator:s.firstCount===Q.length&&s.firstCorrect<20,updatedAt:new Date().toISOString()};
}
async function send(manual){
 if(!state)return;save();try{await fetch(APPS_SCRIPT_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({action:'save',payload:JSON.stringify(payload())})});notice('Saved on device. Record sent; server receipt cannot be confirmed by this browser.')}
 catch{notice('Saved on device. Network send failed; download progress and retry later.')}
}
function download(){
 if(!state){notice('Start or continue before downloading progress.');return}
 save();const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=C.assignmentKey+'-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function applyLoaded(d){
 const incoming=d.state||d;K.validate(incoming,Q,C.assignmentKey);if(incoming.student.email!==who().email)throw Error('Saved email does not match.');loadLocal();state=K.merge(state,incoming,Q,C.assignmentKey);state.student=who();save();notice('Progress restored, including all recorded runs. Press Start / Continue.');
}
function cloudLoad(){
 if(!valid())return;const cb='phaseLoad_'+Date.now(),script=document.createElement('script');let timeout;
 function clean(){clearTimeout(timeout);delete window[cb];script.remove()}
 window[cb]=r=>{try{if(r?.found)applyLoaded(r.payload);else notice('No server draft found. Use device save or progress file.')}catch(e){notice('Server draft could not be loaded: '+e.message)}finally{clean()}};
 script.src=APPS_SCRIPT_URL+'?'+new URLSearchParams({action:'load',assignmentKey:C.assignmentKey,email:who().email,callback:cb});script.onerror=()=>{clean();notice('Server load failed. Use device save or progress file.')};timeout=setTimeout(()=>{clean();notice('Server load timed out. Use device save or progress file.')},12000);document.body.append(script);
}
$('identity').onsubmit=e=>{e.preventDefault();begin()};$('restart').onclick=restart;$('save').onclick=()=>send(true);$('download').onclick=download;$('loadCloud').onclick=cloudLoad;
$('loadFile').onchange=async e=>{if(!e.target.files?.length||!valid()){e.target.value='';return}const start=$('identity').querySelector('[type=submit]');start.disabled=true;try{applyLoaded(JSON.parse(await e.target.files[0].text()))}catch(err){notice('Progress file could not be loaded: '+err.message)}finally{e.target.value='';start.disabled=false}};
try{const v=JSON.parse(localStorage.getItem(C.assignmentKey+'|identity'));if(v){$('studentName').value=v.name;$('email').value=v.email;$('period').value=v.period}}catch{}
document.addEventListener('visibilitychange',()=>{tick();if(state&&started&&document.hidden){run().tabLeaves++;stopSpeech()}save()});
for(const ev of ['copy','paste'])document.addEventListener(ev,()=>{if(state&&started){run()[ev+'Count']++;save()}});
window.addEventListener('pagehide',()=>{stopSpeech();save()});setInterval(()=>{if(started)save()},5000);
