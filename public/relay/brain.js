'use strict';
// User-taught text is never executed, even when it resembles a command.
data.facts??=[];data.clips??=[];
const normalize=x=>x.toLowerCase().replace(/[?!.]+$/g,'').trim().replace(/\s+/g,' ');
function tokens(x){
 return new Set(normalize(x).split(' ').filter(w=>!['please','is','are','the','a','tell','me','what','about','does','mean','my'].includes(w)))
}
function similarity(q,k){
 const a=tokens(q),b=tokens(k);
 return 2*[...a].filter(w=>b.has(w)).length/(a.size+b.size||1)
}
let lastFact;
function teach(name,value){
 const k=normalize(name);
 if(!k||!value.trim())return say('Try teach DNS = Domain Name System');
 data.facts=data.facts.filter(f=>f.k!==k);
 data.facts.unshift({k,value:value.trim()});lastFact=k;say('Remembered “'+k+'” in this browser.');save()
}
function memory(){
 reply.hidden=false;reply.replaceChildren();
 el(reply,'strong','Local memory • '+data.facts.length);
 data.facts.forEach(({k,value})=>{
 const row=el(reply,'div',k+' — '+value+' ');btn(row,'Forget',()=>{forget(k);memory()})
 });
 btn(reply,'Teach an answer',()=>draft('teach '));
}
function forget(k){
 const before=data.facts.length;data.facts=data.facts.filter(f=>f.k!==k);
 say(before===data.facts.length?'I don’t have that saved.':'Forgot “'+k+'”.');save()
}
function brain(s){
 let m;const q=normalize(s);
 if((m=s.match(/^(?:teach|remember)\s+(.+?)\s*(?:=|:|\s+is\s+)\s*(.+)$/i)))teach(m[1],m[2]);
 else if(/^(?:show )?(?:my )?memory$/.test(q))memory();
 else if(q==='forget that'&&lastFact)forget(lastFact);
 else if(q.startsWith('forget '))forget(q.slice(7));
 else if(/^(?:hi|hello|hey)(?: relay)?$/.test(q)){
 const name=data.facts.find(f=>f.k==='my name')?.value;
 say('Hello'+(name?', '+name:'')+'. You have '+data.tasks.filter(t=>!t.done).length+' open tasks.')
 }else if(/^(?:list|show|read)(?: my)? tasks$/.test(q))say(data.tasks.map((t,i)=>(i+1)+'. '+(t.done?'✓ ':'')+t.text).join('\n')||'Your list is clear.');
 else if(/^(?:what (?:is|should i do) next|next task)$/.test(q))say(data.tasks.find(t=>!t.done)?.text||'Your list is clear.');
 else if((m=s.match(/^remind me to (.+)$/i)))run('task '+m[1]);
 else if(/^(?:help|commands)$/.test(q))guide(false);
 else if(/^(?:what(?:'s| is) (?:the )?)?(time|date)(?: is it)?$/.test(q))return false;
 else{
 const topic=q.replace(/^(?:what is |what's |who is |ask |tell me about |explain |recall )/,'');
 const found=data.facts.find(f=>f.k===topic);
 if(found){lastFact=found.k;say(found.value)}
 else if(topic!==q||s.endsWith('?')){
 const ranked=data.facts.map(f=>[similarity(topic,f.k),f]).filter(([score])=>score>=.55).sort((a,b)=>b[0]-a[0]);
 say(ranked.length?'Which memory did you mean?':'I haven’t learned that yet.');
 for(const [,f] of ranked.slice(0,3))btn(reply,f.k,()=>{lastFact=f.k;say(f.value)});
 btn(reply,'Teach me',()=>draft('teach '+topic+' = '))
 }else return false
 }
 return true
}
$('ai').onclick=memory;
// Short, speaker-specific templates. Compare normalized log-band energy with dynamic time warping.
function distance(a,b){
 let prev=Array(b.length+1).fill(Infinity);prev[0]=0;
 for(const x of a){
 const row=[Infinity];
 b.forEach((y,j)=>{
 const cost=1-x.reduce((sum,v,k)=>sum+v*y[k],0);
 row.push(cost+Math.min(prev[j],prev[j+1]+.025,row[j]+.025))
 });prev=row
 }
 return prev[b.length]/Math.max(a.length,b.length)
}
let recording=false;
async function listen(command){
 if(recording)return;
 recording=true;let stream,ctx;
 try{
 if(!navigator.mediaDevices?.getUserMedia||!window.AudioContext)throw Error();
 stream=await navigator.mediaDevices.getUserMedia({audio:true});
 ctx=new AudioContext();await ctx.resume();
 const src=ctx.createMediaStreamSource(stream),an=ctx.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=0;src.connect(an);
 const bins=new Float32Array(an.frequencyBinCount),frames=[];
 $('mic').classList.add('on');reply.hidden=false;reply.textContent='Speak now • 2.5 seconds';
 const start=performance.now();
 while(performance.now()-start<2500&&!document.hidden){
 await new Promise(resolve=>setTimeout(resolve,32));an.getFloatFrequencyData(bins);
 const bands=Array(20).fill(-90);
 for(let i=1;i<bins.length;i++){
 const hz=i*ctx.sampleRate/an.fftSize;if(hz<100||hz>=6000)continue;
 const k=Math.min(19,Math.floor(20*Math.log(hz/100)/Math.log(60)));
 bands[k]=Math.max(bands[k],bins[i])
 }
 frames.push(bands)
 }
 const loud=frames.filter(x=>Math.max(...x)>-57).map(x=>{
 const mean=x.reduce((a,b)=>a+b)/x.length;
 const centered=x.map(n=>n-mean);const norm=Math.hypot(...centered)||1;
 return centered.map(n=>+(n/norm).toFixed(4))
 });
 if(loud.length<6||document.hidden)return say('No clear phrase. Try again in a quiet room.');
 if(command){
 data.clips=data.clips.filter(c=>c.command!==command);data.clips.unshift({command,frames:loud});say('Shortcut saved. Tap the microphone to try it.');save()
 }else{
 const matches=data.clips.map(c=>({command:c.command,d:distance(loud,c.frames)})).sort((a,b)=>a.d-b.d);
 if(!matches.length||matches[0].d>.29||matches[1]&&matches[1].d-matches[0].d<.015)return say('No clear match. Try again or type a command.');
 const choice=matches[0].command;say('Did you mean “'+choice+'”?');btn(reply,'Run shortcut',()=>run(choice));btn(reply,'Cancel',()=>say('Cancelled.'))
 }
 }catch{say('Microphone unavailable. Check permission or use typed commands.')}
 finally{stream?.getTracks().forEach(t=>t.stop());ctx?.close();recording=false;$('mic').classList.remove('on')}
}
function train(){
 $('heading').textContent='Train a voice shortcut';const g=$('guide');g.replaceChildren();
 el(g,'p','Type a command, then record a short phrase. Relay stores a sound pattern locally. Matching is approximate, so review each suggestion.');
 const input=el(g,'input','');input.placeholder='Example: daily briefing';input.maxLength=180;input.value=field.value;
 btn(g,'Record phrase',()=>{if(!input.value.trim())return input.focus();modal.close();listen(input.value.trim())});
 data.clips.forEach(c=>btn(g,'Remove “'+c.command+'”',()=>{data.clips=data.clips.filter(x=>x!==c);save();modal.close()}));
 modal.showModal()
}
$('wake').onclick=train;$('mic').onclick=()=>data.clips.length?listen():train();
