const fs=require('fs'), vm=require('vm'), assert=require('assert/strict'), path=require('path');
const root=path.resolve(__dirname,'..');
for(const type of ['introduction','review']){
 const html=fs.readFileSync(path.join(root,'worksheets','block-1-'+type,'index.html'),'utf8');
 const data=html.match(/<script id="assignment-data" type="application\/json">([\s\S]*?)<\/script>/)[1];
 const storage=new Map(); const nodes={};let now=Date.now();
 class Node {constructor(id){this.id=id;this.value='';this.textContent='';this.hidden=false;this.disabled=false;this.classList={add:()=>{}};this.dataset={};this.innerHTML=''}focus(){}reportValidity(){return true}querySelectorAll(){return [new Node('button'),new Node('button'),new Node('button')]}querySelector(){return new Node('button')}}
 const get=id=>nodes[id]??(nodes[id]=new Node(id));get('assignment-data').textContent=data;
 const context={console,Map,Set,structuredClone,URLSearchParams,Blob,Date:class extends Date{constructor(...args){super(...(args.length?args:[now]))}static now(){return now}},document:{getElementById:get,hidden:false,addEventListener(){},querySelectorAll(){return [new Node('a'),new Node('b'),new Node('c')]}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setTimeout:()=>0,clearTimeout(){},setInterval(){},fetch:async()=>({}),confirm:()=>true};
 context.window=context;context.window.addEventListener=()=>{};context.globalThis=context;
 vm.createContext(context);
 for(const f of ['shared/core.js','shared/app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context);
 get('studentName').value='Test Learner';get('period').value='3';get('email').value='teacher-test@example.invalid';
 const evalJS=s=>vm.runInContext(s,context);
 evalJS('begin()');
 const first=evalJS('currentId');now+=1000;
 evalJS('answer((Q.find(q=>q.id===currentId).answer+1)%3,{classList:{add(){}}})');
 assert.equal(evalJS('result().firstCorrect'),0);assert.equal(evalJS('result().firstCount'),1);
 // Attempts cannot pile up on one card; locked answer is ignored.
 evalJS('answer(0,{classList:{add(){}}})');assert.equal(evalJS('result().attempts'),1);
 evalJS('begin()');assert.notEqual(evalJS('currentId'),first);
 for(let k=0;k<24;k++){now+=6000;evalJS('answer(Q.find(q=>q.id===currentId).answer,{classList:{add(){}}});render()')}
 assert.equal(evalJS('currentId'),first);assert.equal(evalJS('result().firstCorrect'),24);
 now+=4000;evalJS('answer(Q.find(q=>q.id===currentId).answer,{classList:{add(){}}});render()');
 const result=evalJS('result()');assert.equal(result.done,true);assert.equal(result.attempts,26);assert.equal(result.firstCorrect,24);assert.equal(result.fastFirstCount,1);
 const ticket=get('ticket').innerHTML;for(const v of ['Test Learner','24 / 25','Assignment started','Run completed','Median first-response time','Question-by-question timing'])assert.ok(ticket.includes(v),v);
 const p=evalJS('payload()');assert.equal(p.firstAttemptScore,24);assert.equal(p.masteryScore,25);assert.equal(p.attemptCount,26);assert.equal(Object.keys(p.firstResponseTimestamps).length,25);assert.equal(Object.keys(p.firstResponseSeconds).length,25);
 evalJS('begin()');assert.equal(get('ticket').hidden,false);
 evalJS('restart()');assert.equal(evalJS('state.runs.length'),2);assert.equal(evalJS('payload().attemptCount'),26);assert.equal(evalJS('payload().originalFirstAttemptScore'),24);
 console.log('PASS '+type+': simulated DOM/app integration, lock after miss, local reload, all initial responses before correction, ticket timestamps, first score, timing payload, restart history');
}
